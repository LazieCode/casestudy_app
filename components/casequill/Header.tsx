"use client";

import React from "react";
import { BriefcaseIcon, PlusIcon, LogoutIcon, UserIcon } from "@/components/casequill/icons/Icons";
import { User, Space } from "@/lib/casequill/types";

interface HeaderProps {
  user: User;
  space: Space;
  onCreateNew: () => void;
  onLogout: () => void;
  onBackToUserDashboard: () => void;
  onShowMembers: () => void;
  onShowCaseStudies: () => void;
  isMembersView: boolean;
}

const Header: React.FC<HeaderProps> = ({
  user,
  space,
  onCreateNew,
  onLogout,
  onBackToUserDashboard,
  onShowMembers,
  onShowCaseStudies,
  isMembersView,
}) => {
  return (
    <header className="bg-gray-800 border-b border-gray-700 sticky top-0 z-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={onBackToUserDashboard}
              className="text-gray-400 hover:text-white mr-4 p-1 rounded-full focus:outline-none focus:ring-2 focus:ring-white"
            >
              &larr; All Spaces
            </button>
            <span className="h-6 w-px bg-gray-600 mr-4 hidden sm:inline"></span>
            <BriefcaseIcon className="h-8 w-8 text-brand-blue" />
            <div className="ml-3">
              <span className="text-md font-bold text-white hidden sm:inline">
                {space.name}
              </span>
              <p className="text-xs text-gray-400">
                Space Code: <span className="font-mono bg-gray-700 px-1 py-0.5 rounded">{space.spaceCode}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-x-4">
            <div className="flex items-center gap-x-2">
              <button
                type="button"
                onClick={onShowCaseStudies}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                  !isMembersView
                    ? "bg-white/10 text-white"
                    : "bg-transparent text-gray-300 hover:bg-white/10"
                }`}
              >
                Case Studies
              </button>
              <button
                type="button"
                onClick={onShowMembers}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                  isMembersView
                    ? "bg-white/10 text-white"
                    : "bg-transparent text-gray-300 hover:bg-white/10"
                }`}
              >
                Members
              </button>
            </div>
            {space.role === "ADMIN" && (
              <button
                onClick={onCreateNew}
                type="button"
                className="inline-flex items-center gap-x-1.5 rounded-md bg-brand-blue px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-blue-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue transition-colors"
              >
                <PlusIcon className="-ml-0.5 h-5 w-5" />
                Create New
              </button>
            )}
            <div className="flex items-center gap-x-2">
              <div className="p-1.5 bg-gray-700 rounded-full">
                <UserIcon className="h-5 w-5 text-gray-300" />
              </div>
              <span className="text-sm text-gray-300 hidden md:inline">
                {user.email}
              </span>
            </div>
            <button
              onClick={onLogout}
              type="button"
              title="Logout"
              className="inline-flex items-center justify-center h-9 w-9 rounded-md bg-white/10 text-sm font-semibold text-white shadow-sm hover:bg-white/20 transition-colors"
            >
              <LogoutIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
