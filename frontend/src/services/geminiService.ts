
import { GoogleGenAI, Modality } from "@google/genai";
import { ChatMessage, TranscriptSegment, QuizQuestion } from "../types";

// Safe initialization helper
const getGenAI = () => {
  const apiKey = import.meta.env.VITE_API_KEY;
  if (!apiKey) {
    console.error("GoogleGenAI Error: API Key is missing. Please check your .env file and ensure VITE_API_KEY is set.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateChatResponse = async (
  history: ChatMessage[],
  currentMessage: string,
  contextTranscript: TranscriptSegment[],
  courseContext?: string
): Promise<string> => {
  const ai = getGenAI();
  if (!ai) return "Error: API Key is missing. Check console for details.";

  const transcriptText = contextTranscript
    .map(s => `[${s.startTime}s - ${s.endTime}s]: ${s.text}`)
    .join("\n");

  let fullContext = `Current Video Transcript:\n${transcriptText}`;
  
  if (courseContext) {
      fullContext += `\n\n--- BROADER COURSE CONTEXT ---\n${courseContext}\n------------------------------`;
  }

  try {
    const model = 'gemini-2.5-flash'; 
    
    const response = await ai.models.generateContent({
      model: model,
      contents: [
        { role: 'user', parts: [{ text: `Context:\n${fullContext}` }] },
        ...history.map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.text }]
        })),
        { role: 'user', parts: [{ text: currentMessage }] }
      ],
      config: {
        systemInstruction: "You are a helpful AI Tutor. You have access to the current video transcript and, if available, the structure of the entire course. Use the course context to answer questions about prerequisites, next steps, or related topics in other units.",
      }
    });

    return response.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I encountered an error processing your request.";
  }
};

export const summarizeNotes = async (notes: string[]): Promise<string> => {
    const ai = getGenAI();
    if (!ai) return "API Key missing.";
    
    const notesText = notes.join("\n- ");
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Please summarize the following student notes into a coherent study guide:\n- ${notesText}`,
        });
        return response.text || "No summary generated.";
    } catch (e) {
        console.error(e);
        return "Error generating summary.";
    }
}

export const generateQuizFromTranscript = async (transcript: TranscriptSegment[]): Promise<QuizQuestion[]> => {
    const ai = getGenAI();
    if (!ai || transcript.length === 0) return [];

    const textContent = transcript.map(t => t.text).join(" ");
    
    // Limit context to ~2000 chars to avoid token limits and focus on key concepts
    const context = textContent.substring(0, 4000);

    const prompt = `
      Based on the following text, generate 3 multiple-choice questions to test understanding.
      Return ONLY a raw JSON array (no markdown formatting).
      Format:
      [
        {
          "id": "1",
          "question": "Question text here?",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "correctIndex": 0
        }
      ]
      
      Text: "${context}"
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        });

        const jsonStr = response.text || "[]";
        const questions = JSON.parse(jsonStr);
        return questions;
    } catch (e) {
        console.error("Quiz Gen Error:", e);
        return [];
    }
};

// --- TTS Helpers ---

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

// Helper to encode AudioBuffer to WAV for Blob creation
function bufferToWav(abuffer: AudioBuffer, len: number) {
    let numOfChan = abuffer.numberOfChannels,
        length = len * numOfChan * 2 + 44,
        buffer = new ArrayBuffer(length),
        view = new DataView(buffer),
        channels = [], i, sample,
        offset = 0,
        pos = 0;
  
    // write WAVE header
    setUint32(0x46464952);                         // "RIFF"
    setUint32(length - 8);                         // file length - 8
    setUint32(0x45564157);                         // "WAVE"
  
    setUint32(0x20746d66);                         // "fmt " chunk
    setUint32(16);                                 // length = 16
    setUint16(1);                                  // PCM (uncompressed)
    setUint16(numOfChan);
    setUint32(abuffer.sampleRate);
    setUint32(abuffer.sampleRate * 2 * numOfChan); // avg. bytes/sec
    setUint16(numOfChan * 2);                      // block-align
    setUint16(16);                                 // 16-bit (hardcoded in this example)
  
    setUint32(0x61746164);                         // "data" - chunk
    setUint32(length - pos - 4);                   // chunk length
  
    // write interleaved data
    for(i = 0; i < abuffer.numberOfChannels; i++)
      channels.push(abuffer.getChannelData(i));
  
    while(pos < len) {
      for(i = 0; i < numOfChan; i++) {             // interleave channels
        sample = Math.max(-1, Math.min(1, channels[i][pos])); // clamp
        sample = (0.5 + sample < 0 ? sample * 32768 : sample * 32767)|0; // scale to 16-bit signed int
        view.setInt16(44 + offset, sample, true);          // write 16-bit sample
        offset += 2;
      }
      pos++;
    }
  
    return new Blob([buffer], {type: "audio/wav"});
  
    function setUint16(data: number) {
      view.setUint16(pos, data, true);
      pos += 2;
    }
  
    function setUint32(data: number) {
      view.setUint32(pos, data, true);
      pos += 4;
    }
}

export const generateAudioBlobFromText = async (text: string): Promise<Blob | null> => {
    const ai = getGenAI();
    if (!ai) {
        console.error("Audio Gen Error: No API Key found.");
        return null;
    }

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: text }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' },
                    },
                },
            },
        });

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) return null;

        // Decode for browser playback compat
        const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
        const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContext, 24000, 1);
        
        // Convert back to WAV Blob
        return bufferToWav(audioBuffer, audioBuffer.length);
    } catch (e) {
        console.error("Error generating audio blob", e);
        return null;
    }
}

export const generateSpeechFromNotes = async (text: string): Promise<void> => {
  const ai = getGenAI();
  if (!ai) {
    alert("API Key missing. Cannot generate audio. Please check your .env file.");
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (!base64Audio) {
      throw new Error("No audio data received");
    }

    const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
    const outputNode = outputAudioContext.createGain();
    outputNode.connect(outputAudioContext.destination);

    const audioBuffer = await decodeAudioData(
      decode(base64Audio),
      outputAudioContext,
      24000,
      1,
    );
    
    const source = outputAudioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(outputNode);
    source.start();

  } catch (error) {
    console.error("TTS Error:", error);
    alert("Failed to generate audio from notes.");
  }
};