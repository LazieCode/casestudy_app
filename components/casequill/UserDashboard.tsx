"use client";

import React, { useState, useEffect } from "react";
import { User, Space } from "@/lib/casequill/types";
import { fetchSpaces, createSpace, joinSpace } from "@/lib/casequill/api";
import {
  BriefcaseIcon,
  LogoutIcon,
  PlusIcon,
  UserIcon,
  UsersIcon,
  ShareIcon,
  KeyIcon,
} from "@/components/casequill/icons/Icons";

interface UserDashboardProps {
  user: User;
  onSelectSpace: (space: Space) => void;
  onLogout: () => void;
}

const SpaceCard: React.FC<{
  space: Space;
  onSelect: (space: Space) => void;
}> = ({ space, onSelect }) => (
  <div
    onClick={() => onSelect(space)}
    className="bg-gray-800 border border-gray-700 rounded-lg p-5 flex flex-col justify-between cursor-pointer hover:border-brand-blue transition-colors"
  >
    <div>
      <h3 className="text-lg font-bold text-white">{space.name}</h3>
      <p className="text-xs text-gray-400 mt-1">
        Code: <span className="font-mono bg-gray-700 px-1 py-0.5 rounded">{space.spaceCode}</span>
      </p>
    </div>
    <div className="mt-4 flex items-center text-sm text-gray-400">
      <UsersIcon className="h-4 w-4 mr-2" />
      <span>{space.memberIds.length} Member(s)</span>
    </div>
  </div>
);

const UserDashboard: React.FC<UserDashboardProps> = ({
  user,
  onSelectSpace,
  onLogout,
}) => {
  const [spaces, setSpaces] = useState<{ owned: Space[]; shared: Space[] }>(
    { owned: [], shared: [] },
  );
  const [newSpaceName, setNewSpaceName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const [isJoining, setIsJoining] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [joinError, setJoinError] = useState<string | null>(null);

  const refreshSpaces = async () => {
    try {
      const result = await fetchSpaces();
      setSpaces(result);
    } catch (err) {
      console.error("Failed to load spaces", err);
    }
  };

  useEffect(() => {
    refreshSpaces();
  }, [user.id]);

  const handleCreateSpace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSpaceName.trim()) return;
    try {
      await createSpace(newSpaceName.trim());
      await refreshSpaces();
      setNewSpaceName("");
      setIsCreating(false);
    } catch (err) {
      console.error("Failed to create space", err);
    }
  };

  const handleJoinSpace = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError(null);
    if (!joinCode.trim()) return;
    try {
      await joinSpace(joinCode);
      await refreshSpaces();
      setJoinCode("");
      setIsJoining(false);
    } catch (err: any) {
      setJoinError(err?.message || "Failed to join space");
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200">
      <header className="bg-gray-800 border-b border-gray-700">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center">
              <BriefcaseIcon className="h-8 w-8 text-brand-blue" />
              <span className="ml-3 text-2xl font-bold text-white">
                CaseQuill
              </span>
            </div>
            <div className="flex items-center gap-x-4">
              <div className="flex items-center gap-x-2">
                <div className="p-1.5 bg-gray-700 rounded-full">
                  <UserIcon className="h-5 w-5 text-gray-300" />
                </div>
                <span className="text-sm text-gray-300">{user.email}</span>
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

      <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h1 className="text-3xl font-bold text-white">Your Spaces</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setIsJoining(true);
                setIsCreating(false);
              }}
              type="button"
              className="inline-flex items-center gap-x-1.5 rounded-md bg-white/10 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-white/20"
            >
              <KeyIcon className="h-5 w-5" />
              Join a Space
            </button>
            <button
              onClick={() => {
                setIsCreating(true);
                setIsJoining(false);
              }}
              type="button"
              className="inline-flex items-center gap-x-1.5 rounded-md bg-brand-blue px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-blue-dark"
            >
              <PlusIcon className="h-5 w-5" />
              Create New Space
            </button>
          </div>
        </div>

        {isCreating && (
          <div className="bg-gray-800 p-4 rounded-lg mb-8 border border-gray-700">
            <form
              onSubmit={handleCreateSpace}
              className="flex items-center gap-4"
            >
              <input
                type="text"
                value={newSpaceName}
                onChange={(e) => setNewSpaceName(e.target.value)}
                placeholder="Enter new space name..."
                className="flex-grow rounded-md border-0 bg-white/5 py-2 px-3 text-white ring-1 ring-inset ring-gray-700 focus:ring-2 focus:ring-brand-blue"
                autoFocus
              />
              <button
                type="submit"
                className="rounded-md bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-500"
              >
                Create
              </button>
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="rounded-md bg-white/10 px-3 py-2 text-sm font-semibold text-white hover:bg-white/20"
              >
                Cancel
              </button>
            </form>
          </div>
        )}

        {isJoining && (
          <div className="bg-gray-800 p-4 rounded-lg mb-8 border border-gray-700">
            <form onSubmit={handleJoinSpace} className="space-y-3">
              <div className="flex items-center gap-4">
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  placeholder="Enter space code..."
                  className="flex-grow rounded-md border-0 bg-white/5 py-2 px-3 text-white ring-1 ring-inset ring-gray-700 focus:ring-2 focus:ring-brand-blue"
                  autoFocus
                />
                <button
                  type="submit"
                  className="rounded-md bg-indigo-500 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-400"
                >
                  Join
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsJoining(false);
                    setJoinError(null);
                  }}
                  className="rounded-md bg-white/10 px-3 py-2 text-sm font-semibold text-white hover:bg-white/20"
                >
                  Cancel
                </button>
              </div>
              {joinError && (
                <p className="text-sm text-red-400">{joinError}</p>
              )}
            </form>
          </div>
        )}

        <div className="space-y-10">
          <div>
            <h2 className="text-xl font-semibold text-white flex items-center gap-x-3">
              <UserIcon className="h-6 w-6 text-gray-400" /> My Spaces
            </h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {spaces.owned.length > 0 ? (
                spaces.owned.map((space) => (
                  <SpaceCard
                    key={space.id}
                    space={space}
                    onSelect={onSelectSpace}
                  />
                ))
              ) : (
                <p className="text-gray-400 col-span-full">
                  You haven't created any spaces yet.
                </p>
              )}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white flex items-center gap-x-3">
              <ShareIcon className="h-6 w-6 text-gray-400" /> Shared With Me
            </h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {spaces.shared.length > 0 ? (
                spaces.shared.map((space) => (
                  <SpaceCard
                    key={space.id}
                    space={space}
                    onSelect={onSelectSpace}
                  />
                ))
              ) : (
                <p className="text-gray-400 col-span-full">
                  No spaces have been shared with you.
                </p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default UserDashboard;
