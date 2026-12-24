export type ParsedSearch = { search: string; city: string | null };

/** "Eskişehir", "ESKİŞEHİR" ve "eskisehir" aynı sayılsın diye harfleri sadeleştirir. */
function simplify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i');
}

/**
 * API, aranan metni başlık, şirket ve şehirde tek parça olarak arar; "izmir mobil" sonuç
 * vermez. Metindeki şehir adı ayrılıp API'ye şehir filtresi olarak gönderilir.
 */
export function separateCity(text: string, cities: string[]): ParsedSearch {
  const words = text.split(/\s+/);
  for (const [index, word] of words.entries()) {
    const city = cities.find((name) => simplify(name) === simplify(word));
    if (city) return { search: words.filter((_, i) => i !== index).join(' '), city };
  }
  return { search: text, city: null };
}
