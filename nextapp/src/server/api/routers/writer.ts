import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";
import { GenDocSectionUpdateInputSchema } from "prisma/generated/zod";
import { SectionGenerationOutlineSchema } from "~/lib/types/default-outline";
import writeCimUsingOutline from "../agents/writer-agent-outline";
import { v4 } from "uuid";
import { type AICallAttribution } from "~/server/api/ai-calls/ai-call-utils";
import Logger from "~/server/utils/logger";

export const writerRouter = createTRPCRouter({
  startSectionGeneration: protectedProcedure
    .input(
      z.object({
        existingId: z.number().optional(),
        projectId: z.number(),
        title: z.string(),
        narrative: z.string(),
        sortOrder: z.number(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { existingId, projectId, title, narrative, sortOrder } = input;
      const project = await ctx.db.project.findUniqueOrThrow({
        where: { id: projectId, user_id: ctx.session.user.id },
      });
      let genDocSection;
      if (existingId != null) {
        genDocSection = await ctx.db.genDocSection.update({
          where: { id: existingId, project_id: project.id },
          data: {
            title,
            narrative,
            sort_order: sortOrder,
            sources: [],
            charts: [],
            markdown_content: null,
            chain_of_thought_uuid: null,
          },
        });
      } else {
        genDocSection = await ctx.db.genDocSection.create({
          data: {
            title,
            narrative,
            project_id: project.id,
            sort_order: sortOrder,
            sources: [],
            charts: [],
            markdown_content: null,
          },
        });
      }
      return genDocSection;
    }),
  getSections: protectedProcedure
    .input(
      z.object({
        projectId: z.number(),
        sectionIds: z.array(z.number()).optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const { projectId, sectionIds } = input;
      const project = await ctx.db.project.findUniqueOrThrow({
        where: { id: projectId, user_id: ctx.session.user.id },
      });
      const genDocSections = await ctx.db.genDocSection.findMany({
        where: {
          project_id: project.id,
          ...(sectionIds != null ? { id: { in: sectionIds } } : {}),
        },
      });
      return genDocSections;
    }),
  createGenDocSection: protectedProcedure
    .input(
      z.object({
        projectId: z.number(),
        sectionType: z.string(),
        sortOrder: z.number(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { projectId, sectionType, sortOrder } = input;
      const project = await ctx.db.project.findUniqueOrThrow({
        where: { id: projectId, user_id: ctx.session.user.id },
      });

      const genDocSection = await ctx.db.genDocSection.create({
        data: {
          project_id: project.id,
          title: sectionType,
          narrative: "",
          sort_order: sortOrder,
        },
      });
      return genDocSection;
    }),
  updateGenDocSection: protectedProcedure
    .input(
      z.object({
        projectId: z.number(),
        sectionId: z.number(),
        updateData: GenDocSectionUpdateInputSchema,
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { projectId, sectionId, updateData } = input;
      const project = await ctx.db.project.findUniqueOrThrow({
        where: { id: projectId, user_id: ctx.session.user.id },
      });
      // const { sources, charts, ...otherData } = section;
      const genDocSection = await ctx.db.genDocSection.update({
        where: { project_id: project.id, id: sectionId },
        data: updateData,
      });
      return genDocSection;
    }),
  deleteGenDocSection: protectedProcedure
    .input(
      z.object({
        projectId: z.number(),
        sectionId: z.number(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { projectId, sectionId } = input;
      const project = await ctx.db.project.findUniqueOrThrow({
        where: { id: projectId, user_id: ctx.session.user.id },
      });
      const genDocSection = await ctx.db.genDocSection.findUniqueOrThrow({
        where: { id: sectionId, project_id: project.id },
      });
      await ctx.db.genDocSection.delete({ where: { id: genDocSection.id } });
    }),
  updateGenDocSectionOrder: protectedProcedure
    .input(
      z.object({
        projectId: z.number(),
        updatedOrder: z.array(
          z.object({
            sectionId: z.number(),
            newSortOrder: z.number(),
          }),
        ),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { projectId, updatedOrder } = input;
      const project = await ctx.db.project.findUniqueOrThrow({
        where: { id: projectId, user_id: ctx.session.user.id },
      });
      const genDocSections = await ctx.db.genDocSection.findMany({
        where: {
          id: { in: updatedOrder.map((o) => o.sectionId) },
          project_id: project.id,
        },
      });
      if (genDocSections.length < updatedOrder.length) {
        throw new Error("Invalid input");
      }
      const transaction = updatedOrder.map(({ sectionId, newSortOrder }) =>
        ctx.db.genDocSection.update({
          where: { id: sectionId },
          data: { sort_order: newSortOrder },
        }),
      );
      await ctx.db.$transaction(transaction);

      return await ctx.db.genDocSection.findMany({
        where: {
          id: { in: updatedOrder.map((o) => o.sectionId) },
          project_id: project.id,
        },
        orderBy: { sort_order: "asc" },
      });
    }),
  writeSectionUsingOutline: protectedProcedure
    .input(
      z.object({
        existingSectionId: z.number(),
        projectId: z.number(),
        sectionType: z.string(),
        outline: SectionGenerationOutlineSchema,
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { existingSectionId, projectId, outline } = input;
      const project = await ctx.db.project.findUniqueOrThrow({
        where: { id: projectId, user_id: ctx.session.user.id },
      });
      const existingSection = await ctx.db.genDocSection.findUniqueOrThrow({
        where: { id: existingSectionId, project_id: projectId },
      });
      const sectionType = existingSection.title;

      const attribution: AICallAttribution = {
        project,
        user: ctx.session.user,
        chainOfThoughtUUID: v4(),
      };

      Logger.event("cim-writer-with-outline-call", {
        attribution,
        sectionId: existingSection.id,
        sectionType: sectionType,
        outline,
      });
      const timeBeforeCimWriterCall = new Date();
      const writerResult = await writeCimUsingOutline(
        attribution,
        sectionType,
        outline,
      );
      Logger.event("cim-writer-with-outline-result", {
        attribution,
        writerResultIsNull: writerResult == null,
        durationMs: new Date().getTime() - timeBeforeCimWriterCall.getTime(),
        sectionId: existingSection.id,
        sectionType: sectionType,
      });
      if (writerResult == null) {
        Logger.error("writeCimUsingOutline-failure", {
          data: {
            attribution,
            existingSectionId,
            projectId,
            sectionType,
            outline,
          },
        });
        return null;
      }

      const { markdown, sources, charts, structuredContent } = writerResult;
      console.log("WRITING STRUCTIRED CONTENT");
      console.log(structuredContent);
      console.log("THIS IS IT");
      const updatedSection = await ctx.db.genDocSection.update({
        where: {
          id: existingSection.id,
        },
        data: {
          markdown_content: markdown,
          structured_content: structuredContent,
          sources,
          charts,
          chain_of_thought_uuid: attribution.chainOfThoughtUUID,
        },
      });

      return updatedSection;
    }),
  removeFooterLogo: protectedProcedure
    .input(
      z.object({
        projectId: z.number(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { projectId } = input;
      const project = await ctx.db.project.findUniqueOrThrow({
        where: { id: projectId, user_id: ctx.session.user.id },
      });
      return await ctx.db.project.update({
        where: { id: project.id },
        data: { seller_logo_id: null },
      });
    }),
});

export type WriterRouter = typeof writerRouter;
