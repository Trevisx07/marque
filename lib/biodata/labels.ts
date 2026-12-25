/** Printed label language. Values the family types are never translated. */
export type LabelLanguage = "en" | "hi" | "gu";

export const LANGUAGE_CHOICES: { id: LabelLanguage; label: string }[] = [
  { id: "en", label: "English" },
  { id: "hi", label: "हिन्दी" },
  { id: "gu", label: "ગુજરાતી" },
];

/** English phrase to [Hindi, Gujarati]. */
const DICTIONARY: Record<string, [string, string]> = {
  Biodata: ["परिचय पत्र", "પરિચય પત્ર"],
  "Personal details": ["व्यक्तिगत विवरण", "વ્યક્તિગત વિગતો"],
  Horoscope: ["कुंडली विवरण", "કુંડળી વિગતો"],
  Community: ["धर्म और समाज", "ધર્મ અને સમાજ"],
  "Education and career": ["शिक्षा और व्यवसाय", "શિક્ષણ અને વ્યવસાય"],
  Family: ["पारिवारिक विवरण", "પારિવારિક વિગતો"],
  "About me": ["मेरे बारे में", "મારા વિશે"],
  "Partner preferences": ["जीवनसाथी की अपेक्षा", "જીવનસાથીની અપેક્ષા"],
  Contact: ["संपर्क", "સંપર્ક"],

  "Date of birth": ["जन्म तिथि", "જન્મ તારીખ"],
  "Time of birth": ["जन्म समय", "જન્મ સમય"],
  "Place of birth": ["जन्म स्थान", "જન્મ સ્થળ"],
  Height: ["कद", "ઊંચાઈ"],
  Complexion: ["रंग", "વાન"],
  "Blood group": ["रक्त समूह", "બ્લડ ગ્રુપ"],
  "Marital status": ["वैवाहिक स्थिति", "વૈવાહિક સ્થિતિ"],
  "Mother tongue": ["मातृभाषा", "માતૃભાષા"],
  Rashi: ["राशि", "રાશિ"],
  Nakshatra: ["नक्षत्र", "નક્ષત્ર"],
  Gotra: ["गोत्र", "ગોત્ર"],
  Manglik: ["मांगलिक", "માંગલિક"],
  Kundli: ["कुंडली", "કુંડળી"],
  Religion: ["धर्म", "ધર્મ"],
  Caste: ["जाति", "જ્ઞાતિ"],
  "Sub-caste": ["उपजाति", "પેટા જ્ઞાતિ"],
  Education: ["शिक्षा", "શિક્ષણ"],
  Details: ["विवरण", "વિગત"],
  Occupation: ["व्यवसाय", "વ્યવસાય"],
  Organisation: ["संस्थान", "સંસ્થા"],
  "Annual income": ["वार्षिक आय", "વાર્ષિક આવક"],
  "Work location": ["कार्य स्थान", "કાર્ય સ્થળ"],
  Father: ["पिता", "પિતા"],
  Mother: ["माता", "માતા"],
  Sibling: ["भाई / बहन", "ભાઈ / બહેન"],
  "Family type": ["परिवार", "પરિવાર"],
  "Family values": ["पारिवारिक मूल्य", "પારિવારિક મૂલ્યો"],
  "Native place": ["मूल निवास", "મૂળ વતન"],
  Diet: ["आहार", "આહાર"],
  Hobbies: ["रुचियाँ", "શોખ"],
  Age: ["आयु", "ઉંમર"],
  "Contact person": ["संपर्क व्यक्ति", "સંપર્ક વ્યક્તિ"],
  Phone: ["फ़ोन", "ફોન"],
  Email: ["ईमेल", "ઈમેલ"],
  Address: ["पता", "સરનામું"],
};

export function translate(text: string, language: LabelLanguage = "en"): string {
  if (language === "en") return text;
  return DICTIONARY[text]?.[language === "hi" ? 0 : 1] ?? text;
}
