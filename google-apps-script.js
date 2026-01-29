function doPost(e) {
  try {
    const folderId = "11XWcQgTgKMI3t-pEFt2Xsk09oaS5vOsO"; // REEMPLAZA ESTO CON EL ID DE TU CARPETA DE DRIVE

    // Obtener datos del request
    const data = JSON.parse(e.postData.contents);
    const nombreEstudiante = data.studentName || "Estudiante";
    const fileName = data.fileName;
    const base64File = data.fileData; // Viene sin el prefijo "data:application/pdf;base64,"

    // Decodificar el archivo
    const blob = Utilities.newBlob(
      Utilities.base64Decode(base64File),
      "application/pdf",
      fileName,
    );

    // Guardar en la carpeta específica
    const folder = DriveApp.getFolderById(folderId);
    const file = folder.createFile(blob);

    // Renombrar archivo para mejor organización: "Nombre - NombreArchivo"
    file.setName(nombreEstudiante + " - " + fileName);

    return ContentService.createTextOutput(
      JSON.stringify({
        status: "success",
        message: "Archivo subido correctamente",
        fileUrl: file.getUrl(),
      }),
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(
      JSON.stringify({
        status: "error",
        message: error.toString(),
      }),
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doOptions(e) {
  var headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
  return ContentService.createTextOutput("")
    .setMimeType(ContentService.MimeType.TEXT)
    .setHeaders(headers);
}
