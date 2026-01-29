
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  /**
   * IMPORTANTE: Reemplaza estos valores con los de tu proyecto de Supabase
   * para que el examen guarde los resultados realmente.
   */
  private supabaseUrl = 'https://TU_PROYECTO.supabase.co';
  private supabaseKey = 'TU_ANON_KEY_DE_SUPABASE';

  async saveResult(data: { nombre: string; email: string; ci: string; score: number; answers: any }) {
    try {
      const response = await fetch(`${this.supabaseUrl}/rest/v1/exam_results`, {
        method: 'POST',
        headers: {
          'apikey': this.supabaseKey,
          'Authorization': `Bearer ${this.supabaseKey}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify({
          nombre: data.nombre,
          email: data.email,
          ci: data.ci,
          score: data.score,
          answers: data.answers
        })
      });

      if (!response.ok) {
        throw new Error('Error al guardar en base de datos');
      }
      console.log('Resultado guardado exitosamente en Supabase');
      return true;
    } catch (e) {
      console.error('Error de conexión con Supabase:', e);
      return false;
    }
  }
}
