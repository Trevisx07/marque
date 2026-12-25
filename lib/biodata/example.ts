import { type BiodataData, uid } from "./types";

export const BIODATA_EXAMPLE_TITLE = "Ananya Iyer Biodata";

/** Sample content for "Load example", thumbnails and the gallery. */
export function exampleBiodata(): BiodataData {
  return {
    personal: {
      fullName: "Ananya Iyer",
      dateOfBirth: "1999-04-18",
      timeOfBirth: "06:25",
      placeOfBirth: "Chennai, Tamil Nadu",
      heightFeet: "5",
      heightInches: "4",
      complexion: "Fair",
      bloodGroup: "O+",
      maritalStatus: "Never married",
      motherTongue: "Tamil",
    },
    astro: {
      rashi: "Mithuna (Gemini)",
      nakshatra: "Punarvasu",
      gotra: "Bharadwaja",
      manglik: "no",
      kundliNote: "Kundli available on request",
    },
    religion: {
      religion: "Hindu",
      caste: "Iyer (Brahmin)",
      subCaste: "Vadama",
    },
    educationCareer: {
      highestEducation: "Chartered Accountant (ICAI)",
      educationDetail: "B.Com, University of Madras",
      occupation: "Chartered Accountant",
      organization: "Rao and Associates, Chennai",
      annualIncome: "₹18 to 20 LPA",
      workLocation: "Chennai",
    },
    family: {
      fatherName: "R. Krishnan Iyer",
      fatherOccupation: "Retired bank manager",
      motherName: "Lakshmi Iyer",
      motherOccupation: "Homemaker",
      siblings: [
        {
          id: uid(),
          relation: "Elder Brother",
          detail: "Married, software engineer in Bengaluru",
        },
      ],
      familyType: "nuclear",
      familyValues: "Traditional values with a modern outlook",
      nativePlace: "Thanjavur, Tamil Nadu",
    },
    lifestyle: {
      diet: "vegetarian",
      hobbies: "Carnatic music, long-distance running, cooking",
      aboutMe:
        "A grounded, family-oriented person who enjoys her work and her weekends equally. I value honesty, curiosity, and a good filter coffee. Looking forward to building a partnership based on mutual respect and shared laughter.",
    },
    partner: {
      enabled: true,
      ageRange: "27 to 31 years",
      heightRange: "5'6\" and above",
      education: "Postgraduate or professionally qualified",
      occupation: "Well-settled professional",
      note: "We would prefer a family based in South India, though this is not a constraint for the right match.",
    },
    contact: {
      contactPerson: "R. Krishnan Iyer",
      relation: "Father",
      phone: "+91 94440 12345",
      email: "krishnan.iyer@example.com",
      address: "12, 4th Cross Street, Adyar",
      city: "Chennai 600020",
    },
    photo: { dataUrl: "", position: "center" },
    meta: { templateId: "kumkum", omStyle: "om" },
  };
}
