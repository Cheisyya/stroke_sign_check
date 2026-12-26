import type { LatLon } from "@/lib/geo/haversine";

export interface City extends LatLon {
  /** Sebutan sehari-hari ditulis dalam kurung supaya ikut ditemukan saat diketik. */
  name: string;
}

/** Titik tengah kota, dipakai saat izin lokasi ditolak atau lokasi laptop meleset. */
const CITIES: City[] = [
  { name: "Ambon", lat: -3.6954, lon: 128.1814 },
  { name: "Balikpapan", lat: -1.2379, lon: 116.8529 },
  { name: "Banda Aceh", lat: 5.5483, lon: 95.3238 },
  { name: "Bandar Lampung", lat: -5.3971, lon: 105.2668 },
  { name: "Bandung", lat: -6.9175, lon: 107.6191 },
  { name: "Banjarbaru", lat: -3.4572, lon: 114.8103 },
  { name: "Banjarmasin", lat: -3.3186, lon: 114.5944 },
  { name: "Bantul", lat: -7.8881, lon: 110.3301 },
  { name: "Banyuwangi", lat: -8.2192, lon: 114.3691 },
  { name: "Batam", lat: 1.1301, lon: 104.0529 },
  { name: "Bekasi", lat: -6.2383, lon: 106.9756 },
  { name: "Bengkulu", lat: -3.7928, lon: 102.2608 },
  { name: "Bima", lat: -8.4606, lon: 118.7267 },
  { name: "Blitar", lat: -8.0954, lon: 112.1609 },
  { name: "Bogor", lat: -6.595, lon: 106.8166 },
  { name: "Bontang", lat: 0.1333, lon: 117.5 },
  { name: "Bukittinggi", lat: -0.3055, lon: 100.3692 },
  { name: "Cianjur", lat: -6.8168, lon: 107.1425 },
  { name: "Cilacap", lat: -7.726, lon: 109.009 },
  { name: "Cilegon", lat: -6.0174, lon: 106.0538 },
  { name: "Cimahi", lat: -6.8722, lon: 107.5425 },
  { name: "Cirebon", lat: -6.732, lon: 108.5523 },
  { name: "Denpasar", lat: -8.6705, lon: 115.2126 },
  { name: "Depok", lat: -6.4025, lon: 106.7942 },
  { name: "Dumai", lat: 1.6654, lon: 101.4476 },
  { name: "Garut", lat: -7.2279, lon: 107.9087 },
  { name: "Gorontalo", lat: 0.5435, lon: 123.0568 },
  { name: "Indramayu", lat: -6.3264, lon: 108.32 },
  { name: "Jakarta", lat: -6.2088, lon: 106.8456 },
  { name: "Jambi", lat: -1.6101, lon: 103.6131 },
  { name: "Jayapura", lat: -2.5337, lon: 140.7181 },
  { name: "Jember", lat: -8.1724, lon: 113.7003 },
  { name: "Karawang", lat: -6.3015, lon: 107.3053 },
  { name: "Kediri", lat: -7.8166, lon: 112.0114 },
  { name: "Kendari", lat: -3.9985, lon: 122.5129 },
  { name: "Klaten", lat: -7.7058, lon: 110.6061 },
  { name: "Kudus", lat: -6.8048, lon: 110.8405 },
  { name: "Kuningan", lat: -6.9759, lon: 108.4836 },
  { name: "Kupang", lat: -10.1772, lon: 123.607 },
  { name: "Lhokseumawe", lat: 5.1801, lon: 97.1507 },
  { name: "Madiun", lat: -7.6298, lon: 111.5239 },
  { name: "Magelang", lat: -7.4706, lon: 110.2178 },
  { name: "Majalengka", lat: -6.8364, lon: 108.2274 },
  { name: "Makassar", lat: -5.1477, lon: 119.4327 },
  { name: "Malang", lat: -7.9666, lon: 112.6326 },
  { name: "Mamuju", lat: -2.6786, lon: 118.8933 },
  { name: "Manado", lat: 1.4748, lon: 124.8421 },
  { name: "Manokwari", lat: -0.8615, lon: 134.062 },
  { name: "Mataram", lat: -8.5833, lon: 116.1167 },
  { name: "Medan", lat: 3.5952, lon: 98.6722 },
  { name: "Merauke", lat: -8.4932, lon: 140.4018 },
  { name: "Padang", lat: -0.9471, lon: 100.4172 },
  { name: "Palangka Raya", lat: -2.2096, lon: 113.9169 },
  { name: "Palembang", lat: -2.9761, lon: 104.7754 },
  { name: "Palu", lat: -0.9003, lon: 119.8779 },
  { name: "Pangkalpinang", lat: -2.1316, lon: 106.1169 },
  { name: "Parepare", lat: -4.0135, lon: 119.6255 },
  { name: "Pasuruan", lat: -7.6453, lon: 112.9075 },
  { name: "Pekalongan", lat: -6.8886, lon: 109.6753 },
  { name: "Pekanbaru", lat: 0.5071, lon: 101.4478 },
  { name: "Pematangsiantar", lat: 2.9595, lon: 99.0687 },
  { name: "Pontianak", lat: -0.0263, lon: 109.3425 },
  { name: "Probolinggo", lat: -7.7543, lon: 113.2159 },
  { name: "Purwakarta", lat: -6.5569, lon: 107.4433 },
  { name: "Purwokerto (Banyumas)", lat: -7.4214, lon: 109.2342 },
  { name: "Salatiga", lat: -7.3305, lon: 110.5084 },
  { name: "Samarinda", lat: -0.5022, lon: 117.1536 },
  { name: "Semarang", lat: -6.9667, lon: 110.4167 },
  { name: "Serang", lat: -6.1201, lon: 106.1503 },
  { name: "Sidoarjo", lat: -7.4478, lon: 112.7183 },
  { name: "Singkawang", lat: 0.906, lon: 108.9872 },
  { name: "Sleman", lat: -7.7165, lon: 110.3556 },
  { name: "Sorong", lat: -0.8762, lon: 131.2558 },
  { name: "Subang", lat: -6.5716, lon: 107.7587 },
  { name: "Sukabumi", lat: -6.9277, lon: 106.93 },
  { name: "Surabaya", lat: -7.2575, lon: 112.7521 },
  { name: "Surakarta (Solo)", lat: -7.5755, lon: 110.8243 },
  { name: "Tangerang", lat: -6.1783, lon: 106.6319 },
  { name: "Tangerang Selatan (Tangsel)", lat: -6.2886, lon: 106.7179 },
  { name: "Tanjungpinang", lat: 0.9186, lon: 104.4665 },
  { name: "Tarakan", lat: 3.3274, lon: 117.5785 },
  { name: "Tasikmalaya", lat: -7.3274, lon: 108.2207 },
  { name: "Tegal", lat: -6.8694, lon: 109.1402 },
  { name: "Ternate", lat: 0.7893, lon: 127.3774 },
  { name: "Timika", lat: -4.5467, lon: 136.8833 },
  { name: "Yogyakarta (Jogja)", lat: -7.7956, lon: 110.3695 },
];

const REGION_PREFIX = /^(kota|kabupaten|kab\.?)\s+/;

/** Kota yang namanya diawali kata kunci tampil lebih dulu. */
export function searchCities(query: string) {
  const keyword = query.trim().toLowerCase().replace(REGION_PREFIX, "");
  if (!keyword) return CITIES;

  const startsWith: City[] = [];
  const contains: City[] = [];
  for (const city of CITIES) {
    const name = city.name.toLowerCase();
    if (name.startsWith(keyword)) startsWith.push(city);
    else if (name.includes(keyword)) contains.push(city);
  }
  return [...startsWith, ...contains];
}
