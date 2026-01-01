import React, {
  createContext,
  type ReactNode,
  useContext,
  useState,
  useEffect,
} from "react";
import type { Project } from "@prisma/client";
import {
  type MetadataConfigs,
  type MetadataKey,
  type MetadataResult,
} from "~/lib/types/project-metadata/types";
import { fetchProjectMetadata } from "./utils";
import { type z } from "zod";

type MetadataMap = {
  [K in MetadataKey]?: z.infer<(typeof MetadataConfigs)[K]["schema"]> | null;
};

type ProjectMetadataContextType = {
  project: Project;
  metadataMap: MetadataMap;
  getAndCacheMetadata: <K extends MetadataKey>(
    key: K,
  ) => Promise<MetadataResult<K> | null>;
};

const ProjectMetadataContext = createContext<
  ProjectMetadataContextType | undefined
>(undefined);

export const ProjectMetadataProvider = ({
  project,
  children,
}: {
  project: Project;
  children: ReactNode;
}) => {
  const [metadataMap, setMetadataMap] = useState<MetadataMap>({});

  const getAndCacheMetadata = async <K extends MetadataKey>(
    key: K,
  ): Promise<MetadataResult<K> | null> => {
    if (metadataMap[key] !== undefined) {
      return metadataMap[key];
    }
    const value = await fetchProjectMetadata(project, key);
    setMetadataMap((prev) => ({ ...prev, [key]: value }));
    return value;
  };

  return (
    <ProjectMetadataContext.Provider
      value={{ project, metadataMap, getAndCacheMetadata }}
    >
      {children}
    </ProjectMetadataContext.Provider>
  );
};

export const useMetadata = <K extends MetadataKey>(
  key: K,
): { isLoading: boolean; value: MetadataResult<K> | null } => {
  const context = useContext(ProjectMetadataContext);
  if (!context) {
    throw new Error(
      "useMetadata must be used within a ProjectMetadataProvider",
    );
  }
  const { metadataMap, getAndCacheMetadata } = context;
  const value = metadataMap[key];

  useEffect(() => {
    if (value === undefined) {
      void getAndCacheMetadata(key);
    }
  }, [key, value, getAndCacheMetadata]);

  const isLoading = value === undefined;
  return { isLoading, value: value ?? null };
};
