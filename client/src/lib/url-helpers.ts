export function toSlug(str: string): string {
  return str
    .toLowerCase()
    .replace(/[\/\\]/g, '-')
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]/g, '')
    .replace(/\-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function fromSlug(slug: string): string {
  return decodeURIComponent(slug)
    .replace(/-/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

export function buildVehicleUrl(make: string, model: string, generation: string, engine: string): string {
  return `/chiptuning-files/${encodeURIComponent(toSlug(make))}/${encodeURIComponent(toSlug(model))}/${encodeURIComponent(toSlug(generation))}/${encodeURIComponent(toSlug(engine))}`;
}

export function parseVehicleUrl(params: {
  make?: string;
  model?: string;
  generation?: string;
  engine?: string;
}): { make: string; model: string; generation: string; engine: string } {
  return {
    make: params.make ? decodeURIComponent(params.make) : '',
    model: params.model ? decodeURIComponent(params.model) : '',
    generation: params.generation ? decodeURIComponent(params.generation) : '',
    engine: params.engine ? decodeURIComponent(params.engine) : '',
  };
}
