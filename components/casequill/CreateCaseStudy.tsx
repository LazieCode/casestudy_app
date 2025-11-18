"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { CaseStudy, CaseStudyImage } from "@/lib/casequill/types";
import { INITIAL_CASE_STUDY_DATA, INDUSTRIES } from "@/lib/casequill/constants";
import { generateCaseStudyDraft } from "@/lib/casequill/api";
import {
  SparklesIcon,
  SaveIcon,
  ArrowPathIcon,
  UserIcon,
  BuildingIcon,
  CalendarIcon,
  PencilIcon,
  DocumentTextIcon,
  UploadIcon,
  TrashIcon,
  DownloadIcon,
} from "@/components/casequill/icons/Icons";

// FIX: Declare jspdf on window to fix TypeScript error
declare global {
  interface Window {
    jspdf: any;
  }
}

declare const jsPDF: any;
declare const html2canvas: any;

interface CreateCaseStudyProps {
  onSave: (caseStudy: Omit<CaseStudy, "id" | "spaceId">) => void;
  onCancel: () => void;
  initialData?: CaseStudy | null;
}

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });

// --- Sub-components moved outside to prevent re-rendering bug ---

const InputField: React.FC<{
  name: keyof Omit<CaseStudy, "id" | "spaceId" | "images">;
  label: string;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  icon?: React.ReactNode;
}> = ({ name, label, placeholder, value, onChange, type = "text", icon }) => (
  <div>
    <label
      htmlFor={name}
      className="block text-sm font-medium leading-6 text-gray-300"
    >
      {label}
    </label>
    <div className="relative mt-2">
      {icon && (
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          {icon}
        </div>
      )}
      <input
        type={type}
        name={name}
        id={name}
        value={value}
        onChange={onChange}
        className={`block w-full rounded-md border-0 bg-white/5 py-2 ${
          icon ? "pl-10" : "pl-3"
        } text-white shadow-sm ring-1 ring-inset ring-gray-700 focus:ring-2 focus:ring-inset focus:ring-brand-blue sm:text-sm sm:leading-6`}
        placeholder={placeholder}
      />
    </div>
  </div>
);

const TextareaField: React.FC<{
  name: keyof Omit<CaseStudy, "id" | "spaceId" | "images">;
  label: string;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  rows?: number;
  icon?: React.ReactNode;
}> = ({ name, label, placeholder, value, onChange, rows = 3, icon }) => (
  <div>
    <label
      htmlFor={name}
      className="block text-sm font-medium leading-6 text-gray-300"
    >
      {label}
    </label>
    <div className="relative mt-2">
      <div className="pointer-events-none absolute top-3 left-0 flex items-center pl-3">
        {icon}
      </div>
      <textarea
        name={name}
        id={name}
        rows={rows}
        value={value}
        onChange={onChange}
        className="block w-full rounded-md border-0 bg-white/5 py-2 pl-10 text-white shadow-sm ring-1 ring-inset ring-gray-700 focus:ring-2 focus:ring-inset focus:ring-brand-blue sm:text-sm sm:leading-6"
        placeholder={placeholder}
      ></textarea>
    </div>
  </div>
);

const LivePreview: React.FC<{
  data: Omit<CaseStudy, "id" | "spaceId">;
  previewRef: React.RefObject<HTMLDivElement | null>;
}> = ({ data, previewRef }) => {
  const renderImages = (section: "challenge" | "solution" | "results") => {
    const sectionImages = data.images.filter((img) => img.section === section);
    if (sectionImages.length === 0) return null;

    return (
      <div className="grid grid-cols-2 gap-4 my-4">
        {sectionImages.map((img) => (
          <div key={img.id}>
            <img
              src={img.src}
              alt={img.caption || section}
              className="rounded-md object-cover aspect-video w-full"
            />
            {img.caption && (
              <p className="text-sm text-gray-600 mt-2 text-center italic">
                {img.caption}
              </p>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="bg-gray-800 rounded-lg p-2 border border-gray-700 h-full overflow-y-auto">
      <div
        ref={previewRef}
        className="bg-white text-gray-800 p-8 rounded-md shadow-lg h-full"
      >
        <div className="text-center border-b pb-4 mb-6 border-gray-200">
          <h1 className="text-3xl font-bold text-gray-900">
            {data.generatedTitle}
          </h1>
          <p className="text-md text-gray-600 mt-1">
            {data.companyName} & {data.client}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {data.industry === "Other" ? data.customIndustry : data.industry}
          </p>
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">The Challenge</h2>
          <p className="text-gray-700 whitespace-pre-wrap">
            {data.generatedChallenge}
          </p>
          {renderImages("challenge")}
        </div>
        <div className="mt-6">
          <h2 className="text-xl font-bold text-gray-800 mb-2">The Solution</h2>
          <p className="text-gray-700 whitespace-pre-wrap">
            {data.generatedSolution}
          </p>
          {renderImages("solution")}
        </div>
        <div className="mt-6">
          <h2 className="text-xl font-bold text-gray-800 mb-2">Key Results</h2>
          <p className="text-gray-700 whitespace-pre-wrap">
            {data.generatedResults}
          </p>
          {renderImages("results")}
        </div>
      </div>
    </div>
  );
};

const ImageManager: React.FC<{
  images: CaseStudyImage[];
  onImagesChange: (images: CaseStudyImage[]) => void;
  section: CaseStudyImage["section"];
}> = ({ images, onImagesChange, section }) => {
  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const newImages: CaseStudyImage[] = await Promise.all(
        files.map(async (file) => ({
          id: `${Date.now()}-${Math.random()}`,
          src: await fileToBase64(file),
          caption: "",
          section: section,
        })),
      );
      onImagesChange([...images, ...newImages]);
    }
  };

  const handleCaptionChange = (id: string, caption: string) => {
    onImagesChange(
      images.map((img) => (img.id === id ? { ...img, caption } : img)),
    );
  };

  const handleDelete = (id: string) => {
    onImagesChange(images.filter((img) => img.id !== id));
  };

  return (
    <div className="space-y-3 mt-3">
      <div className="relative block w-full rounded-lg border-2 border-dashed border-gray-600 p-4 text-center hover:border-gray-500">
        <UploadIcon className="mx-auto h-8 w-8 text-gray-500" />
        <span className="mt-1 block text-xs font-semibold text-gray-400">
          Add images for this section
        </span>
        <input
          type="file"
          multiple
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {images.map((image) => (
            <div
              key={image.id}
              className="relative group bg-gray-800 p-1 rounded-md"
            >
              <img
                src={image.src}
                alt="preview"
                className="rounded-md w-full aspect-video object-cover"
              />
              <input
                type="text"
                placeholder="Caption..."
                value={image.caption}
                onChange={(e) =>
                  handleCaptionChange(image.id, e.target.value)
                }
                className="mt-1 block w-full rounded-md border-0 bg-white/5 py-1 px-1.5 text-white shadow-sm ring-1 ring-inset ring-gray-700 focus:ring-2 focus:ring-inset focus:ring-brand-blue sm:text-xs"
              />
              <button
                onClick={() => handleDelete(image.id)}
                className="absolute top-1.5 right-1.5 p-1 bg-black/60 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// --- Main Component ---

const CreateCaseStudy: React.FC<CreateCaseStudyProps> = ({
  onSave,
  onCancel,
  initialData,
}) => {
  const [formData, setFormData] = useState<
    Omit<CaseStudy, "id" | "spaceId">
  >(initialData || INITIAL_CASE_STUDY_DATA);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialData) {
      if (!INDUSTRIES.includes(initialData.industry)) {
        setFormData({
          ...initialData,
          customIndustry: initialData.industry,
          industry: "Other",
        });
      } else {
        setFormData(initialData);
      }
    }
  }, [initialData]);

  const handleChange = (
    e:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLTextAreaElement>
      | React.ChangeEvent<HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImagesChange = (
    newImagesForSection: CaseStudyImage[],
    section: CaseStudyImage["section"],
  ) => {
    const otherSectionImages = formData.images.filter(
      (img) => img.section !== section,
    );
    setFormData((prev) => ({
      ...prev,
      images: [...otherSectionImages, ...newImagesForSection],
    }));
  };

  const handleGenerateDraft = useCallback(async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const result = await generateCaseStudyDraft(formData);
      setFormData((prev) => ({
        ...prev,
        generatedTitle: result.title,
        generatedChallenge: result.challenge,
        generatedSolution: result.solution,
        generatedResults: result.results,
      }));
    } catch (err: any) {
      setError(err.message || "An unknown error occurred.");
    } finally {
      setIsGenerating(false);
    }
  }, [formData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalData = {
      ...formData,
      industry:
        formData.industry === "Other"
          ? formData.customIndustry
          : formData.industry,
    };
    onSave(finalData);
  };

  const handleDownloadPdf = async () => {
    if (!previewRef.current) {
      setError("PDF generation library is not available.");
      return;
    }

    try {
      const [{ jsPDF }, html2canvas] = await Promise.all([
        import("jspdf"),
        import("html2canvas-pro"),
      ]);

      const canvas = await html2canvas(previewRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });
      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF("p", "px", [canvas.width, canvas.height]);
      pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);

      const fileName = (formData.generatedTitle || "Case-Study")
        .replace(/[^a-z0-9]/gi, "_")
        .toLowerCase();
      pdf.save(`${fileName}.pdf`);
    } catch (err) {
      console.error("Error generating PDF:", err);
      setError("Could not generate PDF. See console for details.");
    }
  };

  const iconClass = "h-5 w-5 text-gray-400";

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <h1 className="text-3xl font-bold text-white">
        {initialData ? "Edit" : "Create New"} Case Study
      </h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left Side: Form Inputs */}
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <InputField
              name="companyName"
              label="Company Name"
              placeholder="e.g., Innovate Corp."
              value={formData.companyName}
              onChange={handleChange}
              icon={<BuildingIcon className={iconClass} />}
            />
            <InputField
              name="client"
              label="Client"
              placeholder="e.g., Apex Systems"
              value={formData.client}
              onChange={handleChange}
              icon={<UserIcon className={iconClass} />}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <InputField
              name="dateCompleted"
              label="Date Completed"
              placeholder="e.g., Oct 2023"
              type="date"
              value={formData.dateCompleted}
              onChange={handleChange}
              icon={<CalendarIcon className={iconClass} />}
            />
            <div>
              <label
                htmlFor="industry"
                className="block text-sm font-medium leading-6 text-gray-300"
              >
                Industry
              </label>
              <div className="mt-2">
                <select
                  id="industry"
                  name="industry"
                  value={formData.industry}
                  onChange={handleChange}
                  className="block w-full rounded-md border-0 bg-white/5 py-2.5 text-white shadow-sm ring-1 ring-inset ring-gray-700 focus:ring-2 focus:ring-inset focus:ring-brand-blue sm:text-sm sm:leading-6 [&>option]:bg-gray-800"
                >
                  {INDUSTRIES.filter((i) => i !== "All").map((i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          {formData.industry === "Other" && (
            <InputField
              name="customIndustry"
              label="Custom Industry"
              placeholder="Enter custom industry name"
              value={formData.customIndustry}
              onChange={handleChange}
            />
          )}
          <div>
            <TextareaField
              name="challenge"
              label="The Challenge"
              placeholder="Describe the client's problem or pain points."
              value={formData.challenge}
              onChange={handleChange}
              icon={<PencilIcon className={iconClass} />}
            />
            <ImageManager
              images={formData.images.filter((i) => i.section === "challenge")}
              onImagesChange={(imgs) =>
                handleImagesChange(imgs, "challenge")
              }
              section="challenge"
            />
          </div>
          <div>
            <TextareaField
              name="solution"
              label="The Solution (Approach & Implementation)"
              placeholder="Explain your solution and how you implemented it."
              rows={4}
              value={formData.solution}
              onChange={handleChange}
              icon={<DocumentTextIcon className={iconClass} />}
            />
            <ImageManager
              images={formData.images.filter((i) => i.section === "solution")}
              onImagesChange={(imgs) => handleImagesChange(imgs, "solution")}
              section="solution"
            />
          </div>
          <div>
            <TextareaField
              name="results"
              label="Measurable Results"
              placeholder="What were the quantifiable outcomes? (e.g., Increased revenue by 30%)"
              value={formData.results}
              onChange={handleChange}
              icon={<SparklesIcon className={iconClass} />}
            />
            <ImageManager
              images={formData.images.filter((i) => i.section === "results")}
              onImagesChange={(imgs) => handleImagesChange(imgs, "results")}
              section="results"
            />
          </div>
          <TextareaField
            name="takeaways"
            label="Key Takeaways (Lessons Learned)"
            placeholder="Optional: Any key insights or lessons learned."
            value={formData.takeaways}
            onChange={handleChange}
            icon={<DocumentTextIcon className={iconClass} />}
          />
        </div>
        {/* Right Side: Live Preview */}
        <div className="flex flex-col">
          <h2 className="text-xl font-semibold text-white mb-4">Live Preview</h2>
          <div className="flex-grow min-h-[600px]">
            <LivePreview data={formData} previewRef={previewRef} />
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-red-500/20 p-4">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-400">Error</h3>
              <div className="mt-2 text-sm text-red-400">
                <p>{error}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-start gap-4 pt-5 border-t border-gray-700">
        <button
          type="button"
          onClick={handleGenerateDraft}
          disabled={isGenerating}
          className="inline-flex items-center gap-x-2 rounded-md bg-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isGenerating ? (
            <ArrowPathIcon className="h-5 w-5 animate-spin" />
          ) : (
            <SparklesIcon className="h-5 w-5" />
          )}
          {isGenerating ? "Generating..." : "Generate AI Draft"}
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-x-2 rounded-md bg-brand-blue px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-blue-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue transition-colors"
        >
          <SaveIcon className="h-5 w-5" />
          Save Draft
        </button>
        <button
          type="button"
          onClick={handleDownloadPdf}
          className="inline-flex items-center gap-x-2 rounded-md bg-green-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-green-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 transition-colors"
        >
          <DownloadIcon className="h-5 w-5" />
          Download PDF
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="ml-auto rounded-md bg-white/10 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-white/20"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default CreateCaseStudy;
