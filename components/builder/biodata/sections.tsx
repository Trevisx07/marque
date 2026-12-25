"use client";

import { useBiodataStore } from "@/lib/store/biodata";
import { heightCm, isEmailish } from "@/lib/biodata/derive";
import {
  FormSection,
  AddItemButton,
} from "@/components/builder/form/form-section";
import {
  TextField,
  TextAreaField,
  SelectField,
  SegmentedField,
  FieldLabel,
  inputClass,
} from "@/components/builder/form/field";
import { ItemControls } from "@/components/builder/form/item-controls";
import { cn } from "@/lib/utils";

export function PersonalSection() {
  const personal = useBiodataStore((s) => s.data.personal);
  const setSection = useBiodataStore((s) => s.setSection);

  const cm = heightCm(personal.heightFeet, personal.heightInches);

  return (
    <FormSection title="Personal" id="personal">
      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        <TextField
          label="Full name"
          value={personal.fullName}
          onChange={(fullName) => setSection("personal", { fullName })}
          placeholder="Ananya Iyer"
          className="col-span-2"
        />
        <TextField
          label="Date of birth"
          type="date"
          value={personal.dateOfBirth}
          onChange={(dateOfBirth) => setSection("personal", { dateOfBirth })}
        />
        <TextField
          label="Time of birth"
          type="time"
          value={personal.timeOfBirth}
          onChange={(timeOfBirth) => setSection("personal", { timeOfBirth })}
        />
        <TextField
          label="Place of birth"
          value={personal.placeOfBirth}
          onChange={(placeOfBirth) => setSection("personal", { placeOfBirth })}
          placeholder="Chennai, Tamil Nadu"
          className="col-span-2"
        />

        {/* Height: feet + inches, cm derived live */}
        <div className="col-span-2">
          <FieldLabel>Height</FieldLabel>
          <div className="flex items-center gap-2">
            <input
              value={personal.heightFeet}
              onChange={(e) =>
                setSection("personal", {
                  heightFeet: e.target.value.replace(/\D/g, "").slice(0, 1),
                })
              }
              placeholder="5"
              inputMode="numeric"
              aria-label="Height feet"
              className={cn(inputClass, "w-16 text-center")}
            />
            <span className="text-xs text-muted">ft</span>
            <input
              value={personal.heightInches}
              onChange={(e) =>
                setSection("personal", {
                  heightInches: e.target.value.replace(/\D/g, "").slice(0, 2),
                })
              }
              placeholder="4"
              inputMode="numeric"
              aria-label="Height inches"
              className={cn(inputClass, "w-16 text-center")}
            />
            <span className="text-xs text-muted">in</span>
            {cm !== null && (
              <span className="text-[13px] ml-2 text-[color:var(--accent)]">
                · {cm} cm
              </span>
            )}
          </div>
        </div>

        <TextField
          label="Complexion"
          value={personal.complexion}
          onChange={(complexion) => setSection("personal", { complexion })}
          placeholder="Fair / Wheatish"
        />
        <TextField
          label="Blood group"
          value={personal.bloodGroup}
          onChange={(bloodGroup) => setSection("personal", { bloodGroup })}
          placeholder="O+"
        />
        <SelectField
          label="Marital status"
          value={personal.maritalStatus}
          onChange={(maritalStatus) =>
            setSection("personal", { maritalStatus })
          }
          options={[
            { value: "Never married", label: "Never married" },
            { value: "Divorced", label: "Divorced" },
            { value: "Widowed", label: "Widowed" },
            { value: "Awaiting divorce", label: "Awaiting divorce" },
          ]}
        />
        <TextField
          label="Mother tongue"
          value={personal.motherTongue}
          onChange={(motherTongue) => setSection("personal", { motherTongue })}
          placeholder="Tamil"
        />
      </div>
    </FormSection>
  );
}

export function AstroSection() {
  const astro = useBiodataStore((s) => s.data.astro);
  const setSection = useBiodataStore((s) => s.setSection);

  return (
    <FormSection title="Horoscope" id="astro">
      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        <TextField
          label="Rashi"
          value={astro.rashi}
          onChange={(rashi) => setSection("astro", { rashi })}
          placeholder="Mithuna (Gemini)"
        />
        <TextField
          label="Nakshatra"
          value={astro.nakshatra}
          onChange={(nakshatra) => setSection("astro", { nakshatra })}
          placeholder="Punarvasu"
        />
        <TextField
          label="Gotra"
          value={astro.gotra}
          onChange={(gotra) => setSection("astro", { gotra })}
          placeholder="Kashyap"
          className="col-span-2"
        />
        <SegmentedField
          label="Manglik"
          value={astro.manglik}
          onChange={(v) =>
            setSection("astro", {
              manglik:
                v === "yes" || v === "no" || v === "anshik" || v === "unknown"
                  ? v
                  : "",
            })
          }
          options={[
            { value: "yes", label: "Yes" },
            { value: "no", label: "No" },
            { value: "anshik", label: "Anshik" },
            { value: "unknown", label: "Don't know" },
          ]}
          className="col-span-2"
        />
        <TextField
          label="Kundli note"
          value={astro.kundliNote}
          onChange={(kundliNote) => setSection("astro", { kundliNote })}
          placeholder="Kundli available on request"
          className="col-span-2"
        />
      </div>
    </FormSection>
  );
}

export function ReligionSection() {
  const religion = useBiodataStore((s) => s.data.religion);
  const setSection = useBiodataStore((s) => s.setSection);

  return (
    <FormSection title="Religion and community" id="religion">
      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        <TextField
          label="Religion"
          value={religion.religion}
          onChange={(v) => setSection("religion", { religion: v })}
          placeholder="Hindu"
          className="col-span-2"
        />
        <TextField
          label="Caste"
          value={religion.caste}
          onChange={(caste) => setSection("religion", { caste })}
          placeholder="Iyer (Brahmin)"
        />
        <TextField
          label="Sub-caste"
          value={religion.subCaste}
          onChange={(subCaste) => setSection("religion", { subCaste })}
          placeholder="Vadama"
        />
      </div>
    </FormSection>
  );
}

export function EducationCareerSection() {
  const edu = useBiodataStore((s) => s.data.educationCareer);
  const setSection = useBiodataStore((s) => s.setSection);

  return (
    <FormSection title="Education and career" id="career">
      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        <TextField
          label="Highest education"
          value={edu.highestEducation}
          onChange={(highestEducation) =>
            setSection("educationCareer", { highestEducation })
          }
          placeholder="Chartered Accountant (ICAI)"
          className="col-span-2"
        />
        <TextField
          label="Education detail"
          value={edu.educationDetail}
          onChange={(educationDetail) =>
            setSection("educationCareer", { educationDetail })
          }
          placeholder="B.Com, M.Com, Delhi University"
          className="col-span-2"
        />
        <TextField
          label="Occupation"
          value={edu.occupation}
          onChange={(occupation) =>
            setSection("educationCareer", { occupation })
          }
          placeholder="Chartered Accountant"
        />
        <TextField
          label="Organisation"
          value={edu.organization}
          onChange={(organization) =>
            setSection("educationCareer", { organization })
          }
          placeholder="Works at Infosys, Pune"
        />
        <TextField
          label="Annual income"
          value={edu.annualIncome}
          onChange={(annualIncome) =>
            setSection("educationCareer", { annualIncome })
          }
          placeholder="₹12–15 LPA"
        />
        <TextField
          label="Work location"
          value={edu.workLocation}
          onChange={(workLocation) =>
            setSection("educationCareer", { workLocation })
          }
          placeholder="Pune"
        />
      </div>
    </FormSection>
  );
}

const SIBLING_RELATIONS = [
  "Elder Brother",
  "Elder Sister",
  "Younger Brother",
  "Younger Sister",
].map((r) => ({ value: r, label: r }));

export function FamilySection() {
  const family = useBiodataStore((s) => s.data.family);
  const setSection = useBiodataStore((s) => s.setSection);
  const addSibling = useBiodataStore((s) => s.addSibling);
  const updateSibling = useBiodataStore((s) => s.updateSibling);
  const removeSibling = useBiodataStore((s) => s.removeSibling);
  const moveSibling = useBiodataStore((s) => s.moveSibling);

  return (
    <FormSection title="Family" id="family">
      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        <TextField
          label="Father's name"
          value={family.fatherName}
          onChange={(fatherName) => setSection("family", { fatherName })}
          placeholder="R. Krishnan Iyer"
        />
        <TextField
          label="Father's occupation"
          value={family.fatherOccupation}
          onChange={(fatherOccupation) =>
            setSection("family", { fatherOccupation })
          }
          placeholder="Retired Bank Manager, SBI"
        />
        <TextField
          label="Mother's name"
          value={family.motherName}
          onChange={(motherName) => setSection("family", { motherName })}
          placeholder="Lakshmi Iyer"
        />
        <TextField
          label="Mother's occupation"
          value={family.motherOccupation}
          onChange={(motherOccupation) =>
            setSection("family", { motherOccupation })
          }
          placeholder="Homemaker"
        />
      </div>

      {/* Siblings */}
      <div className="mt-5">
        <FieldLabel>Siblings (optional)</FieldLabel>
        <div className="space-y-3">
          {family.siblings.map((sibling, i) => (
            <div
              key={sibling.id}
              className="rounded-lg border border-border-subtle bg-surface p-3"
            >
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-[13px] text-muted">
                  Sibling {i + 1}
                </span>
                <ItemControls
                  onMoveUp={() => moveSibling(sibling.id, -1)}
                  onMoveDown={() => moveSibling(sibling.id, 1)}
                  onRemove={() => removeSibling(sibling.id)}
                  canMoveUp={i > 0}
                  canMoveDown={i < family.siblings.length - 1}
                />
              </div>
              <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2">
                <SelectField
                  label="Relation"
                  value={sibling.relation}
                  onChange={(relation) =>
                    updateSibling(sibling.id, { relation })
                  }
                  options={SIBLING_RELATIONS}
                />
                <TextField
                  label="Detail"
                  value={sibling.detail}
                  onChange={(detail) => updateSibling(sibling.id, { detail })}
                  placeholder="Married, settled in Pune"
                />
              </div>
            </div>
          ))}
          <AddItemButton label="Add sibling" onClick={addSibling} />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-4">
        <SegmentedField
          label="Family type"
          value={family.familyType}
          onChange={(v) =>
            setSection("family", {
              familyType: v === "nuclear" || v === "joint" ? v : "",
            })
          }
          options={[
            { value: "nuclear", label: "Nuclear" },
            { value: "joint", label: "Joint" },
          ]}
          className="col-span-2"
        />
        <TextField
          label="Family values"
          value={family.familyValues}
          onChange={(familyValues) => setSection("family", { familyValues })}
          placeholder="Traditional with a modern outlook"
        />
        <TextField
          label="Native place"
          value={family.nativePlace}
          onChange={(nativePlace) => setSection("family", { nativePlace })}
          placeholder="Thanjavur, Tamil Nadu"
        />
      </div>
    </FormSection>
  );
}

export function LifestyleSection() {
  const lifestyle = useBiodataStore((s) => s.data.lifestyle);
  const setSection = useBiodataStore((s) => s.setSection);

  return (
    <FormSection title="About you" id="lifestyle">
      <div className="space-y-4">
        <SegmentedField
          label="Diet"
          value={lifestyle.diet}
          onChange={(v) =>
            setSection("lifestyle", {
              diet:
                v === "vegetarian" ||
                v === "non-vegetarian" ||
                v === "eggetarian" ||
                v === "jain"
                  ? v
                  : "",
            })
          }
          options={[
            { value: "vegetarian", label: "Vegetarian" },
            { value: "non-vegetarian", label: "Non-vegetarian" },
            { value: "eggetarian", label: "Eggetarian" },
            { value: "jain", label: "Jain" },
          ]}
        />
        <TextField
          label="Hobbies"
          value={lifestyle.hobbies}
          onChange={(hobbies) => setSection("lifestyle", { hobbies })}
          placeholder="Carnatic music, running, cooking"
        />
        <TextAreaField
          label="About me"
          value={lifestyle.aboutMe}
          onChange={(aboutMe) => setSection("lifestyle", { aboutMe })}
          rows={4}
          placeholder="A few honest lines about yourself, the way you'd introduce yourself to family friends."
        />
      </div>
    </FormSection>
  );
}

export function PartnerSection() {
  const partner = useBiodataStore((s) => s.data.partner);
  const setSection = useBiodataStore((s) => s.setSection);

  return (
    <FormSection title="Partner preferences" id="partner">
      <div className="mb-4 flex items-center justify-between rounded-lg border border-border-subtle bg-surface px-4 py-3">
        <div>
          <p className="text-sm text-foreground/85">Include in biodata</p>
          <p className="mt-0.5 text-muted">
            Optional. Many families prefer to discuss this in person.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={partner.enabled}
          aria-label="Include partner preferences"
          onClick={() => setSection("partner", { enabled: !partner.enabled })}
          className={cn(
            "relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-200",
            partner.enabled
              ? "bg-[var(--accent)]"
              : "bg-surface"
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-[left] duration-200",
              partner.enabled ? "left-[22px]" : "left-0.5"
            )}
          />
        </button>
      </div>

      {partner.enabled && (
        <div className="grid grid-cols-2 gap-x-3 gap-y-4">
          <TextField
            label="Age range"
            value={partner.ageRange}
            onChange={(ageRange) => setSection("partner", { ageRange })}
            placeholder="27–31 years"
          />
          <TextField
            label="Height range"
            value={partner.heightRange}
            onChange={(heightRange) => setSection("partner", { heightRange })}
            placeholder={`5'6" and above`}
          />
          <TextField
            label="Education"
            value={partner.education}
            onChange={(education) => setSection("partner", { education })}
            placeholder="Postgraduate or professionally qualified"
            className="col-span-2"
          />
          <TextField
            label="Occupation"
            value={partner.occupation}
            onChange={(occupation) => setSection("partner", { occupation })}
            placeholder="Well-settled professional"
            className="col-span-2"
          />
          <TextAreaField
            label="Note"
            value={partner.note}
            onChange={(note) => setSection("partner", { note })}
            rows={2}
            placeholder="Anything the family would like to add."
            className="col-span-2"
          />
        </div>
      )}
    </FormSection>
  );
}

export function ContactSection() {
  const contact = useBiodataStore((s) => s.data.contact);
  const setSection = useBiodataStore((s) => s.setSection);

  const emailError =
    contact.email.trim() && !isEmailish(contact.email)
      ? "Doesn't look like an email"
      : undefined;

  return (
    <FormSection title="Contact" id="contact">
      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        <TextField
          label="Contact person"
          value={contact.contactPerson}
          onChange={(contactPerson) =>
            setSection("contact", { contactPerson })
          }
          placeholder="R. Krishnan Iyer"
        />
        <TextField
          label="Relation"
          value={contact.relation}
          onChange={(relation) => setSection("contact", { relation })}
          placeholder="Father"
        />
        <TextField
          label="Phone"
          type="tel"
          value={contact.phone}
          onChange={(phone) => setSection("contact", { phone })}
          placeholder="+91 94440 12345"
        />
        <TextField
          label="Email"
          type="email"
          value={contact.email}
          onChange={(email) => setSection("contact", { email })}
          placeholder="krishnan.iyer@example.com"
          error={emailError}
        />
        <TextField
          label="Address"
          value={contact.address}
          onChange={(address) => setSection("contact", { address })}
          placeholder="12, 4th Cross Street, Adyar"
          className="col-span-2"
        />
        <TextField
          label="City"
          value={contact.city}
          onChange={(city) => setSection("contact", { city })}
          placeholder="Chennai 600020"
          className="col-span-2"
        />
      </div>
    </FormSection>
  );
}
