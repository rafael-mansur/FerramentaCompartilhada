import { useState } from 'react';

export default function Avatar({ nome = '', fotoUrl, tamanho = '' }) {
  const [falha, setFalha] = useState(null);
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  const iniciais = partes.length ? `${partes[0][0]}${partes.length > 1 ? partes.at(-1)[0] : ''}`.toLocaleUpperCase('pt-BR') : '?';
  return <span className={`avatar ${tamanho ? `avatar-${tamanho}` : ''}`} role="img" aria-label={`Foto de ${nome}`}>
    {fotoUrl && falha !== fotoUrl ? <img src={fotoUrl} alt="" onError={() => setFalha(fotoUrl)} /> : iniciais}
  </span>;
}
