# Guía de Despliegue: Examen Online con Subida a Google Drive

Sigue estos pasos para publicar tu examen en internet y permitir que los estudiantes suban sus evidencias a tu Google Drive.

## 1. Configurar la Subida a Google Drive (Google Apps Script)

Como GitHub Pages es un sitio estático (no tiene base de datos), usaremos un pequeño script de Google para recibir los archivos.

1.  Ve a [script.google.com](https://script.google.com/) e inicia sesión con tu cuenta de Google.
2.  Haz clic en **"Nuevo proyecto"**.
3.  Borra el código que aparece y copia **todo** el contenido del archivo `google-apps-script.js` que he incluido en este proyecto.
4.  **Importante**: En la línea 2 debes poner el ID de la carpeta de Drive donde quieres guardar los exámenes.
    - Crea una carpeta en tu Google Drive.
    - Abre la carpeta y mira la URL. El ID es la parte final after `folders/`.
    - Ejemplo: `drive.google.com/drive/folders/1A2B3C4D...` -> El ID es `1A2B3C4D...`.
    - Pega ese ID en el código: `const folderId = "1A2B3C4D...";`
5.  Haz clic en **Implantar** (Deploy) -> **Nueva implementación**.
6.  En "Seleccionar tipo", elige **Aplicación web**.
7.  Configura lo siguiente:
    - **Descripción**: "Subida Examen"
    - **Ejecutar como**: "Yo" (tú correo)
    - **Quién tiene acceso**: **Cualquier usuario** (Anyone). _Esto es vital para que los alumnos puedan subir archivos sin iniciar sesión en Google obligatoriamente._
8.  Haz clic en **Implantar**.
9.  Google te pedirá permisos. Autoriza el script (Show Advanced -> Go to ... (unsafe) -> Allow).
10. Copia la **URL de la aplicación web** (termina en `/exec`).

## 2. Preparar el Examen

1.  Abre el archivo `src/app.component.ts`.
2.  Busca la línea que dice `googleScriptUrl = signal('');`.
3.  **OBLIGATORIO PARA QUE FUNCIONE A LOS ALUMNOS**: Pega la URL que copiaste en el paso anterior dentro de las comillas.
    - Ejemplo: `googleScriptUrl = signal('https://script.google.com/macros/s/AKfycbx.../exec');`
4.  Guarda el archivo.

## 3. Desplegar en GitHub Pages

Para que el examen sea accesible públicamente:

1.  Asegúrate de que este código esté subido a un repositorio de GitHub.
2.  Abre la terminal en la carpeta del proyecto.
3.  Ejecuta el comando para construir la aplicación. Debes reemplazar `NOMBRE_REPO` con el nombre exacto de tu repositorio en GitHub:

    ```bash
    npm run build -- --base-href=/NOMBRE_REPO/
    ```

    _Ejemplo: si tu repo es `examen-2025`, usa `--base-href=/examen-2025/`_

4.  Una vez termine, ejecuta el siguiente comando para publicar:

    ```bash
    npx angular-cli-ghpages --dir=dist
    ```

5.  Si todo sale bien, verás un mensaje de "Successfully published via gh-pages".
6.  Tu examen estará disponible en: `https://TU_USUARIO.github.io/NOMBRE_REPO/`

## 4. Prueba Final

1.  Entra al enlace de tu examen.
2.  Si no pegaste la URL del script en el código, verás una caja roja pidiendo la configuración. Pega la URL del script de Google (paso 1.10).
3.  Realiza el examen de prueba.
4.  Al finalizar, descarga el PDF y prueba subirlo usando el botón "Subir PDF".
5.  Verifica en tu carpeta de Google Drive que el archivo haya aparecido.

¡Listo!
