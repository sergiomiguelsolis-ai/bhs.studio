// Rutas entre páginas. En la vista previa estática se usan archivos .html relativos.
const preview = process.env.NEXT_PUBLIC_PREVIEW === '1';
export const routes = {
  home: preview ? 'index.html' : '/',
  beats: preview ? 'beats.html' : '/beats',
};
