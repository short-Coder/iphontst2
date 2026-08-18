import type { Project } from "@/types/project";

const STORAGE_KEY = "web-ide-projects";

type StorageData = {
  version: number;
  projects: Project[];
};

const CURRENT_VERSION = 1;

export function loadProjects(): Project[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return [];
    }

    const data: StorageData = JSON.parse(raw);

    if (!Array.isArray(data.projects)) {
      return [];
    }

    return data.projects;
  } catch (error) {
    console.error("Failed to load projects:", error);
    return [];
  }
}

export function saveProjects(projects: Project[]): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const data: StorageData = {
      version: CURRENT_VERSION,
      projects,
    };

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(data)
    );

    return true;
  } catch (error) {
    console.error("Failed to save projects:", error);
    return false;
  }
}

export function clearProjects(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(STORAGE_KEY);
}

/**
 * IDを指定してプロジェクトを1件取得する
 */
export function getProject(id: string): Project | undefined {
  return loadProjects().find((project) => project.id === id);
}

/**
 * プロジェクトを追加、または既存のものを更新して保存する
 */
export function upsertProject(project: Project): void {
  const projects = loadProjects();
  const index = projects.findIndex((p) => p.id === project.id);

  if (index === -1) {
    projects.push(project);
  } else {
    projects[index] = project;
  }

  saveProjects(projects);
}

/**
 * プロジェクトを削除する
 */
export function deleteProject(id: string): void {
  const projects = loadProjects().filter((project) => project.id !== id);
  saveProjects(projects);
}
