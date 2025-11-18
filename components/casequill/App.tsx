"use client";

import React, { useState, useCallback, useEffect } from "react";
import {
  CaseStudy,
  AppView,
  User,
  Space,
  SpaceMember,
  AuthView,
} from "@/lib/casequill/types";
import Header from "@/components/casequill/Header";
import Dashboard from "@/components/casequill/Dashboard";
import CreateCaseStudy from "@/components/casequill/CreateCaseStudy";
import SignIn from "@/components/casequill/SignIn";
import SignUp from "@/components/casequill/SignUp";
import UserDashboard from "@/components/casequill/UserDashboard";
import {
  fetchCaseStudies,
  createCaseStudy,
  updateCaseStudy,
  fetchSpaceMembers,
  promoteSpaceMember,
  removeSpaceMember,
} from "@/lib/casequill/api";
import { authClient } from "@/lib/auth-client";

interface SpaceMembersPanelProps {
  space: Space;
  currentUser: User;
  canEdit: boolean;
}

const SpaceMembersPanel: React.FC<SpaceMembersPanelProps> = ({
  space,
  currentUser,
  canEdit,
}) => {
  const [members, setMembers] = useState<SpaceMember[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadMembers = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchSpaceMembers(space.id);
        if (isMounted) {
          setMembers(data);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err?.message || "Failed to load members");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadMembers();

    return () => {
      isMounted = false;
    };
  }, [space.id]);

  const handlePromote = async (member: SpaceMember) => {
    try {
      const updated = await promoteSpaceMember(space.id, member.userId);
      setMembers((prev) =>
        prev.map((m) =>
          m.userId === updated.userId ? { ...m, role: updated.role } : m,
        ),
      );
    } catch (err) {
      console.error("Failed to promote member", err);
      alert("Failed to promote member");
    }
  };

  const handleRemove = async (member: SpaceMember) => {
    const confirmed = window.confirm(
      `Remove ${member.email} from this space?`,
    );
    if (!confirmed) return;

    try {
      await removeSpaceMember(space.id, member.userId);
      setMembers((prev) => prev.filter((m) => m.userId !== member.userId));
    } catch (err) {
      console.error("Failed to remove member", err);
      alert("Failed to remove member");
    }
  };

  return (
    <section className="mb-8 bg-gray-800 border border-gray-700 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold text-white">Members</h2>
        {loading && (
          <span className="text-xs text-gray-400">Loading…</span>
        )}
      </div>
      {error && <p className="text-sm text-red-400 mb-2">{error}</p>}
      {members.length === 0 && !loading ? (
        <p className="text-sm text-gray-400">No members yet.</p>
      ) : (
        <ul className="divide-y divide-gray-700">
          {members.map((member) => {
            const isSelf = member.userId === currentUser.id;
            const roleLabel = member.isOwner
              ? "Owner"
              : member.role === "ADMIN"
                ? "Admin"
                : "Member";

            return (
              <li
                key={member.id}
                className="flex items-center justify-between py-2 text-sm text-gray-200"
              >
                <div>
                  <div className="font-medium">{member.email}</div>
                  <div className="text-xs text-gray-400">
                    {member.name && <span>{member.name} · </span>}
                    <span>{roleLabel}</span>
                    {isSelf && <span> · You</span>}
                  </div>
                </div>
                {canEdit && !member.isOwner && !isSelf && (
                  <div className="flex items-center gap-2">
                    {member.role !== "ADMIN" && (
                      <button
                        type="button"
                        onClick={() => handlePromote(member)}
                        className="rounded-md bg-white/10 px-3 py-1 text-xs font-semibold text-white hover:bg-white/20"
                      >
                        Make admin
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemove(member)}
                      className="rounded-md bg-red-600/80 px-3 py-1 text-xs font-semibold text-white hover:bg-red-500"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

const CaseQuillApp: React.FC = () => {
  const [authView, setAuthView] = useState<AuthView>("signIn");
  const [appView, setAppView] = useState<AppView>("userDashboard");

  const [currentSpace, setCurrentSpace] = useState<Space | null>(null);
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([]);
  const [editingCaseStudy, setEditingCaseStudy] = useState<CaseStudy | null>(
    null,
  );

  const { data: session } = authClient.useSession();

  const typedUser = session?.user as { id?: string; email: string } | undefined;

  const currentUser: User | null = typedUser
    ? {
        id: typedUser.id ?? typedUser.email,
        email: typedUser.email,
        password: "",
      }
    : null;

  const handleAuthSuccess = () => {
    setAppView("userDashboard");
  };

  const handleLogout = () => {
    authClient.signOut();
    setCurrentSpace(null);
    setCaseStudies([]);
  };

  const handleSelectSpace = async (space: Space) => {
    setCurrentSpace(space);
    try {
      const studies = await fetchCaseStudies(space.id);
      setCaseStudies(studies);
    } catch (err) {
      console.error("Failed to load case studies", err);
      setCaseStudies([]);
    }
    setAppView("spaceDashboard");
  };

  const handleBackToUserDashboard = () => {
    setCurrentSpace(null);
    setCaseStudies([]);
    setAppView("userDashboard");
  };

  const handleShowMembers = useCallback(() => {
    if (!currentSpace) return;
    setAppView("spaceMembers");
  }, [currentSpace]);

  const handleShowCaseStudies = useCallback(() => {
    if (!currentSpace) return;
    setAppView("spaceDashboard");
  }, [currentSpace]);

  const handleCreateNewCaseStudy = useCallback(() => {
    if (!currentSpace || currentSpace.role !== "ADMIN") return;
    setEditingCaseStudy(null);
    setAppView("createCaseStudy");
  }, [currentSpace]);

  const handleEditCaseStudy = useCallback((caseStudy: CaseStudy) => {
    setEditingCaseStudy(caseStudy);
    setAppView("createCaseStudy");
  }, []);

  const handleSaveCaseStudy = useCallback(
    async (caseStudy: Omit<CaseStudy, "id" | "spaceId">) => {
      if (!currentSpace) return;

      try {
        let updated: CaseStudy[];

        if (editingCaseStudy) {
          const updatedCs = await updateCaseStudy(
            currentSpace.id,
            editingCaseStudy.id,
            caseStudy,
          );
          updated = caseStudies.map((cs) =>
            cs.id === updatedCs.id ? updatedCs : cs,
          );
        } else {
          const created = await createCaseStudy(currentSpace.id, caseStudy);
          updated = [...caseStudies, created];
        }

        setCaseStudies(updated);
        setAppView("spaceDashboard");
        setEditingCaseStudy(null);
      } catch (err) {
        console.error("Failed to save case study", err);
      }
    },
    [editingCaseStudy, caseStudies, currentSpace],
  );

  const handleCancelCreate = useCallback(() => {
    setAppView("spaceDashboard");
    setEditingCaseStudy(null);
  }, []);

  // --- Render Logic ---

  if (!currentUser) {
    if (authView === "signIn") {
      return (
        <SignIn
          onLoginSuccess={handleAuthSuccess}
          onSwitchToSignUp={() => setAuthView("signUp")}
        />
      );
    }
    return (
      <SignUp
        onSignUpSuccess={handleAuthSuccess}
        onSwitchToSignIn={() => setAuthView("signIn")}
      />
    );
  }

  // User is logged in
  if (appView === "userDashboard") {
    return (
      <UserDashboard
        user={currentUser}
        onSelectSpace={handleSelectSpace}
        onLogout={handleLogout}
      />
    );
  }

  // A space is selected, showing the case study dashboard, members, or editor
  if (currentSpace) {
    const canEdit =
      currentSpace.role === "ADMIN" ||
      (currentUser && currentSpace.ownerId === currentUser.id);
    return (
      <div className="min-h-screen bg-gray-900">
        <Header
          user={currentUser}
          space={currentSpace}
          onCreateNew={handleCreateNewCaseStudy}
          onLogout={handleLogout}
          onBackToUserDashboard={handleBackToUserDashboard}
          onShowMembers={handleShowMembers}
          onShowCaseStudies={handleShowCaseStudies}
          isMembersView={appView === "spaceMembers"}
        />
        <main className="p-4 sm:p-6 lg:p-8">
          {appView === "spaceDashboard" && (
            <Dashboard
              caseStudies={caseStudies}
              onCreateNew={handleCreateNewCaseStudy}
              onEdit={handleEditCaseStudy}
              canEdit={canEdit}
            />
          )}
          {appView === "spaceMembers" && currentUser && (
            <SpaceMembersPanel
              space={currentSpace}
              currentUser={currentUser}
              canEdit={canEdit}
            />
          )}
          {appView === "createCaseStudy" && (
            <CreateCaseStudy
              onSave={handleSaveCaseStudy}
              onCancel={handleCancelCreate}
              initialData={editingCaseStudy}
            />
          )}
        </main>
      </div>
    );
  }

  // Fallback, should not happen if logic is correct
  return <div>Loading...</div>;
};

export default CaseQuillApp;
