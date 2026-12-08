import multer from 'multer';

export const receberFotoPerfil = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0 },
  fileFilter: (_req, file, cb) => {
    if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) cb(null, true);
    else cb(new multer.MulterError('TIPO_IMAGEM_INVALIDO'));
  },
}).single('foto');
