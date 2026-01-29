
import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Question, StudentInfo } from './models/exam.types';
import { AIService } from './services/ai.service';
import { SupabaseService } from './services/supabase.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styles: [`
    .matching-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    .selected-item {
      border-color: #f46c04 !important;
      background-color: rgba(244, 108, 4, 0.1) !important;
    }
  `]
})
export class AppComponent {
  private aiService = inject(AIService);
  private supabaseService = inject(SupabaseService);
  private http = inject(HttpClient);

  // REEMPLAZAR CON LA URL DE TU SCRIPT DE GOOGLE APPS
  googleScriptUrl = signal('https://script.google.com/macros/s/AKfycbx4G49SyditeXeLrwi1qWLF9U5A35uR3ow5pqsLzqICHUZ32Pz9Z0arvC12ML4pzL13iA/exec'); 

  step = signal<'intro' | 'exam' | 'results'>('intro');
  isLoading = signal(false);
  
  student = signal<StudentInfo>({
    nombre: '',
    email: '',
    ci: ''
  });

  answers = signal<Record<number, any>>({});
  finalScore = signal(0);
  gradedDetails = signal<any[]>([]);

  // Drag and Drop simulation state
  selectedConceptId = signal<string | null>(null);
  currentMatchingState = signal<Record<string, string>>({});

  // Upload State
  selectedFile: File | null = null;
  uploading = signal(false);
  uploadSuccess = signal(false);
  uploadError = signal('');

  questions: Question[] = [
    { id: 1, section: 'A: Selección Múltiple', type: 'multiple-choice', points: 4, text: '¿Cuál es la característica principal que distingue a un sistema abierto de uno cerrado?', choices: [
      { id: 'a', text: 'La cantidad de componentes que posee' },
      { id: 'b', text: 'La interacción con su entorno' },
      { id: 'c', text: 'La velocidad de procesamiento' },
      { id: 'd', text: 'El tamaño de sus subsistemas' }
    ], correctAnswer: 'b' },
    { id: 2, section: 'A: Selección Múltiple', type: 'multiple-choice', points: 4, text: 'El principio de entropía en un sistema se refiere a:', choices: [
      { id: 'e', text: 'La capacidad de autorregulación' },
      { id: 'f', text: 'La tendencia al desorden y desintegración' },
      { id: 'g', text: 'El trabajo conjunto de los componentes' },
      { id: 'h', text: 'La jerarquía de los subsistemas' }
    ], correctAnswer: 'f' },
    { id: 3, section: 'A: Selección Múltiple', type: 'multiple-choice', points: 4, text: 'Un Sistema de Soporte a la Toma de Decisiones (DSS) está diseñado principalmente para:', choices: [
      { id: 'i', text: 'Procesar transacciones diarias' },
      { id: 'j', text: 'Generar reportes operativos estándar' },
      { id: 'k', text: 'Apoyar decisiones semiestructuradas y no estructuradas' },
      { id: 'l', text: 'Automatizar procesos de manufactura' }
    ], correctAnswer: 'k' },
    { id: 4, section: 'A: Selección Múltiple', type: 'multiple-choice', points: 4, text: '¿Cuál es la secuencia correcta de las fases del SDLC tradicional?', choices: [
      { id: 'm', text: 'Diseño -> Análisis -> Planificación -> Implementación' },
      { id: 'n', text: 'Planificación -> Análisis -> Diseño -> Implementación' },
      { id: 'o', text: 'Análisis -> Planificación -> Diseño -> Mantenimiento' },
      { id: 'p', text: 'Implementación -> Diseño -> Análisis -> Planificación' }
    ], correctAnswer: 'n' },
    { id: 5, section: 'A: Selección Múltiple', type: 'multiple-choice', points: 4, text: 'En un DFD, ¿qué símbolo representa un almacén de datos?', choices: [
      { id: 'q', text: 'Círculo o elipse' },
      { id: 'r', text: 'Rectángulo' },
      { id: 's', text: 'Líneas paralelas abiertas' },
      { id: 't', text: 'Flecha' }
    ], correctAnswer: 's' },
    { id: 6, section: 'B: Desarrollo', type: 'development', points: 10, text: 'Explique las diferencias entre un Sistema de Procesamiento de Transacciones (TPS) y un Sistema de Información Gerencial (MIS). Incluya ejemplos.', placeholder: 'Escriba su respuesta aquí...' },
    { id: 7, section: 'B: Desarrollo', type: 'development', points: 10, text: 'Describa tres técnicas de recopilación de información y cuándo es apropiado usar cada una.', placeholder: 'Escriba su respuesta aquí...' },
    { id: 8, section: 'C: Ejercicio Práctico', type: 'development', points: 10, text: 'Dado el caso de una clínica dental, enumere las entidades externas, el proceso central y al menos 3 flujos de datos para un DFD de Contexto.', placeholder: 'Entidades: ..., Proceso: ..., Flujos: ...' },
    { id: 9, section: 'D: Avanzado - Diseño', type: 'multiple-choice', points: 5, text: '¿Qué principio de diseño se viola cuando un módulo realiza múltiples funciones no relacionadas?', choices: [
      { id: 'u', text: 'Bajo acoplamiento' },
      { id: 'v', text: 'Alta cohesión' },
      { id: 'w', text: 'Encapsulamiento' },
      { id: 'x', text: 'Abstracción' }
    ], correctAnswer: 'v' },
    { id: 10, section: 'D: Avanzado - Diseño', type: 'multiple-choice', points: 5, text: 'En el modelo Entidad-Relación, una cardinalidad M:N indica que:', choices: [
      { id: 'y', text: 'Una entidad se relaciona con exactamente una de otra' },
      { id: 'z', text: 'Múltiples instancias de ambas entidades pueden relacionarse entre sí' },
      { id: 'aa', text: 'La relación es opcional en ambos lados' },
      { id: 'bb', text: 'Se requiere una entidad débil' }
    ], correctAnswer: 'z' },
    { id: 11, section: 'E: Base de Datos', type: 'development', points: 10, text: 'Normalice la tabla PEDIDO(id_pedido, fecha, cliente_nombre, producto_nombre, total) hasta la 3ra Forma Normal. Liste las tablas resultantes.', placeholder: 'Tabla 1: ..., Tabla 2: ...' },
    { id: 12, section: 'F: Interfaces', type: 'development', points: 10, text: 'Explique 2 de las 10 heurísticas de Nielsen y cómo aplicarlas en un formulario de login.', placeholder: 'Heurística 1: ..., Heurística 2: ...' },
    { id: 13, section: 'G: Emparejamiento', type: 'matching', points: 16, text: 'Relacione cada concepto con su definición correcta.', matchingPairs: [
      { id: 'm1', concept: 'Caja Negra', definition: 'Se conoce entradas y salidas pero no el proceso interno.' },
      { id: 'm2', concept: 'Sinergia', definition: 'El todo es mayor que la suma de sus partes.' },
      { id: 'm3', concept: 'Homeostasis', definition: 'Capacidad de un sistema para mantener el equilibrio.' },
      { id: 'm4', concept: 'Equifinalidad', definition: 'Llegar al mismo estado final por diferentes caminos.' }
    ]}
  ];

  startExam() {
    if (this.student().nombre && this.student().email && this.student().ci) {
      this.step.set('exam');
    } else {
      alert('Por favor complete todos los datos del estudiante.');
    }
  }

  selectChoice(questionId: number, choiceId: string) {
    this.answers.update(prev => ({ ...prev, [questionId]: choiceId }));
  }

  selectConcept(id: string) {
    this.selectedConceptId.set(id);
  }

  matchDefinition(definitionId: string) {
    const currentConcept = this.selectedConceptId();
    if (currentConcept) {
      this.currentMatchingState.update(prev => ({
        ...prev,
        [currentConcept]: definitionId
      }));
      this.selectedConceptId.set(null);
      this.answers.update(prev => ({ ...prev, [13]: this.currentMatchingState() }));
    } else {
      alert('Primero seleccione un concepto de la izquierda.');
    }
  }

  getShuffledDefinitions() {
    const q = this.questions.find(q => q.id === 13);
    return q?.matchingPairs?.map(p => ({ id: p.id, text: p.definition }))
      .sort(() => 0.5 - Math.random()) || [];
  }

  async finishExam() {
    this.isLoading.set(true);
    let totalScore = 0;
    const details = [];

    for (const q of this.questions) {
      let earned = 0;
      const studentAnswer = this.answers()[q.id];

      if (q.type === 'multiple-choice') {
        if (studentAnswer === q.correctAnswer) earned = q.points;
      } else if (q.type === 'matching') {
        const matches = studentAnswer || {};
        let correctMatches = 0;
        q.matchingPairs?.forEach(pair => {
          if (matches[pair.id] === pair.id) correctMatches++;
        });
        earned = (correctMatches / (q.matchingPairs?.length || 1)) * q.points;
      } else if (q.type === 'development') {
        const criteria = this.getCriteria(q.id);
        earned = await this.aiService.gradeAnswer(q.text, studentAnswer || '', criteria, q.points);
      }

      totalScore += earned;
      details.push({ ...q, studentAnswer, earned: Math.round(earned) });
    }

    const final = Math.round(totalScore);
    this.finalScore.set(final);
    this.gradedDetails.set(details);
    
    // Guardar en Supabase
    await this.supabaseService.saveResult({
      ...this.student(),
      score: final,
      answers: this.answers()
    });

    this.isLoading.set(false);
    this.step.set('results');
  }

  private getCriteria(id: number): string {
    const criteria: Record<number, string> = {
      6: "TPS: transacciones diarias. MIS: reportes para toma de decisiones. Ejemplos como POS vs Dashboards.",
      7: "Entrevistas, cuestionarios, observación directa. Justificación de uso según población.",
      8: "Entidades externas: Paciente, Aseguradora. Proceso: Agendar Cita. Flujos: Datos personales, horario.",
      11: "1FN (átomos), 2FN (dependencia parcial), 3FN (transitivas). Tablas sugeridas: Clientes, Productos, Pedidos.",
      12: "Visibilidad del estado del sistema, prevención de errores, consistencia y estándares."
    };
    return criteria[id] || "";
  }

  printResults() {
    window.print();
  }

  restart() {
    window.location.reload();
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        alert('Por favor seleccione un archivo PDF.');
        return;
      }
      this.selectedFile = file;
    }
  }

  uploadEvidence() {
    if (!this.selectedFile) {
      alert('Por favor seleccione un archivo primero.');
      return;
    }

    if (!this.googleScriptUrl()) {
      alert('Error: La URL del script de Google no está configurada. Por favor contacte al administrador.');
      return;
    }

    this.uploading.set(true);
    this.uploadError.set('');
    
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const base64Coords = e.target.result.split(',')[1];
      const payload = {
        studentName: this.student().nombre,
        fileName: this.selectedFile?.name,
        fileData: base64Coords
      };

      // Usamos fetch porque HttpClient a veces tiene problemas con CORS en scripts de Google si no se configura bien el header
      // Pero intentaremos con HttpClient first con no-cors si es necesario, pero POST a GAS requiere redirect following a veces.
      // La forma mas segura para GAS es usar fetch con mode 'no-cors' o text/plain
      
      // Enviamos como text/plain para evitar preflight OPTIONS que GAS no maneja siempre bien nativamente sin el script doOptions
      this.http.post(this.googleScriptUrl(), JSON.stringify(payload), {
        headers: { 'Content-Type': 'text/plain' }
      }).subscribe({
        next: (res: any) => {
          this.uploadSuccess.set(true);
          this.uploading.set(false);
          if (res.status === 'error') {
            this.uploadError.set(res.message);
            this.uploadSuccess.set(false);
          }
        },
        error: (err) => {
          // GAS a veces retorna respuestas opacas en modo no-cors o redirecciones que HttpClient interpreta como error de parseo si no es JSON valido directo
          // Si el script retorna un redirect (302), HttpClient lo sigue. 
          // Vamos a asumir éxito si no hay error critico, pero GAS devuelve JSON.
          console.error('Upload info:', err);
          // A menudo con GAS y CORS, el error es 'HttpErrorResponse' pero la subida funcionó si el status es 0 o 200.
          // Sin embargo, para tener feedback real, mejor confiamos en el JSON devuelto.
          
          // Fallback a éxito si es un error de parsing de "syntax error" que a veces pasa con redirecciones de Google
          if (err.status === 200 || err.status === 0) {
             // Check if it worked? Difficult without backend confirm.
             // Assume error for safety unless we are sure.
             this.uploadError.set('Ocurrió un error al subir (Posible bloqueo CORS). Intente de nuevo o avise al profesor.');
          } else {
             this.uploadError.set('Error de conexión: ' + err.message);
          }
          this.uploading.set(false);
        }
      });
    };
    reader.readAsDataURL(this.selectedFile);
  }
}
