"use client";

import React from "react";
import { PlusIcon, FolderPlusIcon } from "@/components/casequill/icons/Icons";

interface WelcomeEmptyStateProps {
  onCreateNew: () => void;
}

const WelcomeEmptyState: React.FC<WelcomeEmptyStateProps> = ({ onCreateNew }) => {
  return (
    <div className="max-w-3xl mx-auto mt-10 text-center">
      <div className="bg-white p-8 sm:p-12 rounded-lg shadow-2xl">
        <div className="inline-block p-4 bg-blue-100 rounded-lg">
          <FolderPlusIcon className="h-10 w-10 text-brand-blue" />
        </div>
        <h2 className="mt-6 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          Welcome to CaseQuill!
        </h2>
        <p className="mt-2 text-lg text-gray-600">
          Your centralized hub for powerful case studies.
        </p>

        <div className="mt-8 bg-slate-50 p-6 rounded-lg text-center">
          <h3 className="text-lg font-medium text-gray-800">No Case Studies Yet</h3>
          <p className="mt-1 text-gray-500">Lets create your first one!</p>
          <div className="mt-6">
            <button
              onClick={onCreateNew}
              type="button"
              className="inline-flex items-center gap-x-1.5 rounded-md bg-brand-blue px-4 py-2.5 text-base font-semibold text-white shadow-sm hover:bg-brand-blue-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue transition-colors"
            >
              <PlusIcon className="-ml-0.5 h-5 w-5" />
              Create Your First Case Study
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeEmptyState;
