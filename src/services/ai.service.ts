
import { Injectable } from '@angular/core';
import { GoogleGenAI, Type } from "@google/genai";

@Injectable({ providedIn: 'root' })
export class AIService {
  private ai = new GoogleGenAI({ apiKey: (window as any).process?.env?.API_KEY || '' });

  async gradeAnswer(question: string, studentAnswer: string, expectedCriteria: string, maxPoints: number): Promise<number> {
    if (!studentAnswer || studentAnswer.trim().length < 5) return 0;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Evalúa la siguiente respuesta de un examen de Sistemas de Información I.
        Pregunta: ${question}
        Respuesta del estudiante: ${studentAnswer}
        Criterios esperados: ${expectedCriteria}
        Puntaje máximo: ${maxPoints}
        
        Devuelve únicamente un número entero que represente el puntaje obtenido del 0 al ${maxPoints}.`,
        config: {
          thinkingConfig: { thinkingBudget: 0 }
        }
      });

      const score = parseInt(response.text.trim());
      return isNaN(score) ? 0 : Math.min(score, maxPoints);
    } catch (error) {
      console.error('Error grading with AI:', error);
      return 0; // Fallback score
    }
  }
}
