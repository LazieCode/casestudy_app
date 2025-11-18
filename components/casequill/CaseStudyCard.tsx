"use client";

import React from "react";
import { CaseStudy } from "@/lib/casequill/types";
import {
  BuildingIcon,
  UserIcon,
  CalendarIcon,
  PencilSquareIcon,
} from "@/components/casequill/icons/Icons";

interface CaseStudyCardProps {
  caseStudy: CaseStudy;
  onEdit: (caseStudy: CaseStudy) => void;
  canEdit?: boolean;
}

const CaseStudyCard: React.FC<CaseStudyCardProps> = ({
  caseStudy,
  onEdit,
  canEdit = true,
}) => {
  const handleDownloadReport = async (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();

    const { default: jsPDF } = await import("jspdf");
    const doc = new jsPDF();
    let y = 10;
    const lineHeight = 7;

    const safeName =
      caseStudy.companyName.toLowerCase().replace(/[^a-z0-9]+/g, "-") ||
      "case-study";

    const industry =
      caseStudy.industry === "Other"
        ? caseStudy.customIndustry
        : caseStudy.industry;

    const addSection = (title: string, text: string) => {
      doc.setFont("helvetica", "bold");
      doc.text(title, 10, y);
      y += lineHeight;
      doc.setFont("helvetica", "normal");
      const lines = doc.splitTextToSize(text || "", 180);
      doc.text(lines, 10, y);
      y += lineHeight * (lines.length + 1);
    };

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    const titleLines = doc.splitTextToSize(caseStudy.generatedTitle, 180);
    doc.text(titleLines, 10, y);
    y += lineHeight * (titleLines.length + 1);

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    const metaLines = [
      `Company: ${caseStudy.companyName}`,
      `Client: ${caseStudy.client}`,
      `Industry: ${industry}`,
      `Date Completed: ${caseStudy.dateCompleted}`,
    ];
    metaLines.forEach((line) => {
      doc.text(line, 10, y);
      y += lineHeight;
    });
    y += lineHeight;

    addSection(
      "Challenge",
      caseStudy.generatedChallenge || caseStudy.challenge,
    );
    addSection("Solution", caseStudy.generatedSolution || caseStudy.solution);
    addSection("Results", caseStudy.generatedResults || caseStudy.results);
    addSection("Takeaways", caseStudy.takeaways);

    doc.save(`${safeName}-report.pdf`);
  };

  return (
    <div
      className="bg-gray-800 border border-gray-700 rounded-lg shadow-lg overflow-hidden flex flex-col transition-transform hover:scale-[1.02] hover:shadow-brand-blue/20 cursor-pointer h-full"
      onClick={() => {
        if (canEdit) onEdit(caseStudy);
      }}
    >
      <div className="p-6 flex-grow">
        <h3 className="text-xl font-bold text-white">{caseStudy.generatedTitle}</h3>
        <p className="text-sm text-brand-blue font-medium mt-1">
          {caseStudy.industry === "Other"
            ? caseStudy.customIndustry
            : caseStudy.industry}
        </p>

        <p className="mt-4 text-sm text-gray-300 line-clamp-3">
          {caseStudy.generatedChallenge}
        </p>

        <div className="mt-6 space-y-3 text-sm text-gray-400">
          <div className="flex items-center">
            <BuildingIcon className="h-5 w-5 mr-3 text-gray-500 flex-shrink-0" />
            <span>
              <span className="font-semibold text-gray-300">Company:</span>{" "}
              {caseStudy.companyName}
            </span>
          </div>
          <div className="flex items-center">
            <UserIcon className="h-5 w-5 mr-3 text-gray-500 flex-shrink-0" />
            <span>
              <span className="font-semibold text-gray-300">Client:</span>{" "}
              {caseStudy.client}
            </span>
          </div>
          <div className="flex items-center">
            <CalendarIcon className="h-5 w-5 mr-3 text-gray-500 flex-shrink-0" />
            <span>
              <span className="font-semibold text-gray-300">Date:</span>{" "}
              {caseStudy.dateCompleted}
            </span>
          </div>
        </div>
      </div>
      <div className="bg-gray-700/50 px-6 py-4 mt-auto space-y-2">
        <div className="w-full inline-flex justify-center items-center gap-x-1.5 rounded-md bg-brand-blue/20 px-3 py-2 text-sm font-semibold text-brand-blue">
          <PencilSquareIcon className="h-5 w-5" />
          View & Edit
        </div>
        <button
          type="button"
          onClick={handleDownloadReport}
          className="w-full inline-flex justify-center items-center rounded-md bg-white/5 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10"
        >
          Download Report
        </button>
      </div>
    </div>
  );
};

export default CaseStudyCard;
