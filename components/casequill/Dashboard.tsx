"use client";

import React, { useState } from "react";
import { CaseStudy } from "@/lib/casequill/types";
import { INDUSTRIES } from "@/lib/casequill/constants";
import CaseStudyCard from "@/components/casequill/CaseStudyCard";
import WelcomeEmptyState from "@/components/casequill/WelcomeEmptyState";
import {
  SearchIcon,
  FilterIcon,
  BuildingIcon,
  UserIcon,
  CalendarIcon,
} from "@/components/casequill/icons/Icons";

interface DashboardProps {
  caseStudies: CaseStudy[];
  onCreateNew: () => void;
  onEdit: (caseStudy: CaseStudy) => void;
  canEdit: boolean;
}

const FeaturedCaseStudyCard: React.FC<{
  caseStudy: CaseStudy;
  onEdit: (cs: CaseStudy) => void;
  canEdit: boolean;
}> = ({ caseStudy, onEdit, canEdit }) => {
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
      className="bg-gray-800 border border-gray-700 rounded-lg shadow-lg overflow-hidden flex flex-col h-full transition-transform hover:scale-[1.01] hover:shadow-brand-blue/20 cursor-pointer"
      onClick={() => {
        if (canEdit) onEdit(caseStudy);
      }}
    >
      <div className="p-6 flex-grow flex flex-col">
      <p className="text-sm font-semibold text-brand-blue">SUCCESS STORY</p>
      <h3 className="mt-2 text-2xl font-bold text-white">
        {caseStudy.generatedTitle}
      </h3>
      <p className="text-sm text-gray-400 mt-1">
        {caseStudy.industry === "Other"
          ? caseStudy.customIndustry
          : caseStudy.industry}
      </p>

      <p className="mt-4 text-sm text-gray-300 flex-grow">
        {caseStudy.generatedChallenge}
      </p>

      <div className="mt-6 space-y-3 text-sm text-gray-400 border-t border-gray-700 pt-4">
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
        <div className="w-full text-center rounded-md bg-brand-blue/20 px-3 py-2 text-sm font-semibold text-brand-blue">
          View & Edit Case Study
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

const Dashboard: React.FC<DashboardProps> = ({
  caseStudies,
  onCreateNew,
  onEdit,
  canEdit,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [industryFilter, setIndustryFilter] = useState("All");

  const filteredCaseStudies = caseStudies.filter((cs) => {
    const searchCorpus = `${cs.companyName} ${cs.generatedTitle} ${cs.client}`.toLowerCase();
    const matchesSearch = searchCorpus.includes(searchTerm.toLowerCase());
    const currentIndustry =
      cs.industry === "Other" ? cs.customIndustry : cs.industry;
    const matchesIndustry =
      industryFilter === "All" || currentIndustry === industryFilter;
    return matchesSearch && matchesIndustry;
  });

  if (caseStudies.length === 0) {
    if (!canEdit) {
      return (
        <div className="text-center py-16 px-6 bg-gray-800 rounded-lg">
          <h3 className="text-lg font-medium text-white">
            No Case Studies Yet
          </h3>
          <p className="mt-1 text-sm text-gray-400">
            There are no case studies in this space yet.
          </p>
        </div>
      );
    }
    return <WelcomeEmptyState onCreateNew={onCreateNew} />;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">All Case Studies</h1>
        <p className="mt-2 text-gray-400">
          Search, filter, and manage your generated case studies.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-grow">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <SearchIcon className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search Case Studies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full rounded-md border-0 bg-white/5 py-2 pl-10 text-white shadow-sm ring-1 ring-inset ring-gray-700 focus:ring-2 focus:ring-inset focus:ring-brand-blue sm:text-sm sm:leading-6"
          />
        </div>
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <FilterIcon className="h-5 w-5 text-gray-400" />
          </div>
          <select
            value={industryFilter}
            onChange={(e) => setIndustryFilter(e.target.value)}
            className="block w-full appearance-none rounded-md border-0 bg-white/5 py-2 pl-10 pr-8 text-white shadow-sm ring-1 ring-inset ring-gray-700 focus:ring-2 focus:ring-inset focus:ring-brand-blue sm:text-sm sm:leading-6"
          >
            {INDUSTRIES.map((industry) => (
              <option key={industry} value={industry} className="bg-gray-800">
                {industry}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredCaseStudies.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="md:col-span-1 lg:col-span-1 md:row-span-2">
            <FeaturedCaseStudyCard
              caseStudy={filteredCaseStudies[0]}
              onEdit={onEdit}
              canEdit={canEdit}
            />
          </div>
          {filteredCaseStudies.slice(1).map((cs) => (
            <div key={cs.id} className="md:col-span-1 lg:col-span-1">
              <CaseStudyCard
                caseStudy={cs}
                onEdit={onEdit}
                canEdit={canEdit}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 px-6 bg-gray-800 rounded-lg">
          <h3 className="text-lg font-medium text-white">
            No Matching Case Studies
          </h3>
          <p className="mt-1 text-sm text-gray-400">
            Adjust your search or filter to find what you're looking for.
          </p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
