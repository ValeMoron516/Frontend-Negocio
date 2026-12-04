const logos: Record<string, string> = {
  'tecnoganga': 'tecnoganga',
  'sublime ropa': 'sublime-ropa',
  'el rincon del sabor': 'rincon-del-sabor',
  'hogar dulce hogar': 'hogar-dulce-hogar',
  'pintureria lucci': 'pintureria-lucci',
  'pintureria colorshop': 'pintureria-colorshop',
  'zapateria enzo': 'zapateria-enzo',
  'rotiseria': 'rotiseria',
};

export function logoComercio(negocio?: { nombre?: string | null; imagenUrl?: string | null } | null): string {
  const personalizado = negocio?.imagenUrl?.trim();
  if (personalizado && personalizado !== '/branding/logo-negocio.png') return personalizado;
  const nombre = (negocio?.nombre ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  const logo = Object.prototype.hasOwnProperty.call(logos, nombre) ? logos[nombre] : undefined;
  return logo ? '/branding/comercios/' + logo + '.webp' : '/branding/logo-negocio.png';
}
