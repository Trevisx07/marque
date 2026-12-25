import { type ResumeData, uid } from "@/lib/resume/types";

export const EXAMPLE_TITLE = "Priya Sharma Resume";

/** Sample content for "Load example", thumbnails and the gallery.
 * People and companies are made up. */
export function exampleResume(): ResumeData {
  return {
    contact: {
      fullName: "Priya Sharma",
      title: "Senior Product Designer",
      email: "priya.sharma@example.com",
      phone: "+91 98450 12345",
      location: "Bengaluru, Karnataka",
      links: [
        { id: uid(), label: "Portfolio", url: "priyasharma.design" },
        { id: uid(), label: "LinkedIn", url: "linkedin.com/in/priyasharma" },
      ],
    },
    summary:
      "Product designer with 6 years across fintech and SaaS. I turn ambiguous problems into shipped, measurable interfaces, most recently a payments dashboard used by 40,000 merchants every day.",
    experience: [
      {
        id: uid(),
        role: "Senior Product Designer",
        company: "Kivo Payments",
        location: "Bengaluru",
        startDate: "2022-04",
        endDate: "",
        current: true,
        bullets: [
          "Led design for the merchant payments dashboard, lifting checkout conversion 14% across 40K daily users",
          "Built the design system now adopted by 6 product teams, cutting design-to-dev handoff time in half",
          "Mentor 3 designers; run fortnightly research sessions with merchants in Tier-2 cities",
        ],
      },
      {
        id: uid(),
        role: "Product Designer",
        company: "Tiffin Street",
        location: "Bengaluru",
        startDate: "2019-06",
        endDate: "2022-03",
        current: false,
        bullets: [
          "Redesigned restaurant onboarding, reducing partner drop-off by 22%",
          "Took the grocery storefront from first sketch to launch in 11 weeks",
          "Ran weekly usability tests with riders and restaurant owners",
        ],
      },
      {
        id: uid(),
        role: "Design Intern",
        company: "Banyan Studio",
        location: "Pune",
        startDate: "2018-05",
        endDate: "2018-07",
        current: false,
        bullets: [
          "Designed booking screens for a regional bus operator in Marathi and English",
        ],
      },
    ],
    education: [
      {
        id: uid(),
        degree: "B.Des, Interaction Design",
        institution: "Sabarmati School of Design",
        location: "Ahmedabad",
        startDate: "2015-07",
        endDate: "2019-05",
        score: "8.9 CGPA",
      },
    ],
    skills: [
      "Figma",
      "Design Systems",
      "Prototyping",
      "User Research",
      "Interaction Design",
      "Usability Testing",
      "HTML/CSS",
    ],
    projects: [
      {
        id: uid(),
        name: "Mudra: UPI for feature phones",
        link: "behance.net/priyasharma/mudra",
        description:
          "Concept payments experience for non-smartphone users, designed voice-first.",
        bullets: [
          "Voice-led flows in Hindi and Kannada, tested with 24 users",
          "Shown at a student design exhibition in 2023",
        ],
      },
      {
        id: uid(),
        name: "Lipi type tester",
        link: "github.com/priyasharma/lipi",
        description:
          "Open source tool to compare Indian language fonts at small sizes.",
        bullets: ["Used by 300 designers a month"],
      },
    ],
    custom: [
      {
        id: uid(),
        title: "Certifications",
        items: ["UX Research Certificate, 2021"],
      },
      {
        id: uid(),
        title: "Languages",
        items: ["English, Hindi, Kannada"],
      },
    ],
    meta: { templateId: "onyx" },
  };
}
