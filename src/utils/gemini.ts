import { GoogleGenerativeAI } from '@google/generative-ai';

export class GeminiService {
  private genAI: GoogleGenerativeAI | null = null;
  private model: any = null;

  constructor() {
    // Try to get API key from environment first, then from localStorage
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem('gemini_api_key');
    if (apiKey) {
      this.initializeWithKey(apiKey);
    }
  }

  initializeWithKey(apiKey: string) {
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    localStorage.setItem('gemini_api_key', apiKey);
  }

  isInitialized(): boolean {
    return this.model !== null;
  }

  private fileToGenerativePart(file: File): Promise<any> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64Data = (reader.result as string).split(',')[1];
        resolve({
          inlineData: {
            data: base64Data,
            mimeType: file.type,
          },
        });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async verifyPoseMatch(userImage: File, poseDescription: string): Promise<{ matches: boolean; confidence: number; description: string }> {
    if (!this.model) {
      throw new Error('Gemini API not initialized. Please provide API key.');
    }

    try {
      const imagePart = await this.fileToGenerativePart(userImage);
      
      const prompt = `Analyze this image and determine if the person is performing the following pose: "${poseDescription}".
      
      Please respond with a JSON object containing:
      {
        "matches": boolean (true if the pose matches, false if not),
        "confidence": number (0-100, confidence percentage),
        "description": string (detailed description of what you see in the image)
      }
      
      Be strict in your assessment - the pose should clearly match the description.`;

      const result = await this.model.generateContent([prompt, imagePart]);
      const response = await result.response;
      const text = response.text();
      
      // Extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const jsonResponse = JSON.parse(jsonMatch[0]);
        return {
          matches: jsonResponse.matches || false,
          confidence: jsonResponse.confidence || 0,
          description: jsonResponse.description || text
        };
      }
      
      // Fallback if JSON parsing fails
      const matches = text.toLowerCase().includes('true') && text.toLowerCase().includes('match');
      return {
        matches,
        confidence: matches ? 80 : 20,
        description: text
      };
    } catch (error) {
      console.error('Error verifying pose:', error);
      throw new Error('Failed to verify pose. Please try again.');
    }
  }

  async generateImageSignature(image: File): Promise<string> {
    if (!this.model) {
      throw new Error('Gemini API not initialized. Please provide API key.');
    }

    try {
      const imagePart = await this.fileToGenerativePart(image);
      
      const prompt = `Generate a detailed, unique signature/description of this person's pose, facial features, and positioning that could be used for authentication purposes. Focus on distinctive elements that would be consistent across similar photos of the same person in the same pose. Return only the signature text.`;

      const result = await this.model.generateContent([prompt, imagePart]);
      const response = await result.response;
      const signature = response.text().trim();
      
      // Create a hash from the signature for consistent comparison
      const encoder = new TextEncoder();
      const data = encoder.encode(signature);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      
      return hashHex;
    } catch (error) {
      console.error('Error generating image signature:', error);
      throw new Error('Failed to generate image signature. Please try again.');
    }
  }

  async compareImages(image1: File, image2Base64: string): Promise<{ matches: boolean; confidence: number }> {
    if (!this.model) {
      throw new Error('Gemini API not initialized. Please provide API key.');
    }

    try {
      const imagePart1 = await this.fileToGenerativePart(image1);
      const imagePart2 = {
        inlineData: {
          data: image2Base64.split(',')[1],
          mimeType: 'image/jpeg',
        },
      };
      
      const prompt = `Compare these two images and determine if they show the same person in the same or very similar pose. Consider facial features, body position, and pose similarity.
      
      Please respond with a JSON object:
      {
        "matches": boolean (true if same person and similar pose),
        "confidence": number (0-100, confidence percentage)
      }
      
      Be moderately strict - allow for minor variations in pose but require clear similarity.`;

      const result = await this.model.generateContent([prompt, imagePart1, imagePart2]);
      const response = await result.response;
      const text = response.text();
      
      // Extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const jsonResponse = JSON.parse(jsonMatch[0]);
        return {
          matches: jsonResponse.matches || false,
          confidence: jsonResponse.confidence || 0
        };
      }
      
      // Fallback if JSON parsing fails
      const matches = text.toLowerCase().includes('true') && text.toLowerCase().includes('match');
      return {
        matches,
        confidence: matches ? 75 : 25
      };
    } catch (error) {
      console.error('Error comparing images:', error);
      throw new Error('Failed to compare images. Please try again.');
    }
  }
}

export const geminiService = new GeminiService();