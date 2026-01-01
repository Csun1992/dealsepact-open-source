import { z } from 'zod';
import { Prisma } from '@prisma/client';

/////////////////////////////////////////
// HELPER FUNCTIONS
/////////////////////////////////////////

// JSON
//------------------------------------------------------

export type NullableJsonInput = Prisma.JsonValue | null | 'JsonNull' | 'DbNull' | Prisma.NullTypes.DbNull | Prisma.NullTypes.JsonNull;

export const transformJsonNull = (v?: NullableJsonInput) => {
  if (!v || v === 'DbNull') return Prisma.DbNull;
  if (v === 'JsonNull') return Prisma.JsonNull;
  return v;
};

export const JsonValueSchema: z.ZodType<Prisma.JsonValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.literal(null),
    z.record(z.lazy(() => JsonValueSchema.optional())),
    z.array(z.lazy(() => JsonValueSchema)),
  ])
);

export type JsonValueType = z.infer<typeof JsonValueSchema>;

export const NullableJsonValue = z
  .union([JsonValueSchema, z.literal('DbNull'), z.literal('JsonNull')])
  .nullable()
  .transform((v) => transformJsonNull(v));

export type NullableJsonValueType = z.infer<typeof NullableJsonValue>;

export const InputJsonValueSchema: z.ZodType<Prisma.InputJsonValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.object({ toJSON: z.function(z.tuple([]), z.any()) }),
    z.record(z.lazy(() => z.union([InputJsonValueSchema, z.literal(null)]))),
    z.array(z.lazy(() => z.union([InputJsonValueSchema, z.literal(null)]))),
  ])
);

export type InputJsonValueType = z.infer<typeof InputJsonValueSchema>;


/////////////////////////////////////////
// ENUMS
/////////////////////////////////////////

export const TransactionIsolationLevelSchema = z.enum(['ReadUncommitted','ReadCommitted','RepeatableRead','Serializable']);

export const TextChunkScalarFieldEnumSchema = z.enum(['id','text','type','document_text_id','file_id','project_id','created_at']);

export const ProjectScalarFieldEnumSchema = z.enum(['id','name','user_id','state','website_url','seller_logo_id','created_at','updated_at']);

export const FolderScalarFieldEnumSchema = z.enum(['id','name','parent_id','sharepoint_id','project_id','created_at','updated_at']);

export const FileScalarFieldEnumSchema = z.enum(['id','name','mime_type','size_bytes','sharepoint_id','project_id','folder_id','source_file_id','created_at','updated_at','chain_of_thought_uuid']);

export const LogEventScalarFieldEnumSchema = z.enum(['id','event_type','message','data','user_id','event_time']);

export const AccountScalarFieldEnumSchema = z.enum(['id','userId','type','provider','providerAccountId','refresh_token','access_token','expires_at','token_type','scope','id_token','session_state','refresh_token_expires_in']);

export const SessionScalarFieldEnumSchema = z.enum(['id','sessionToken','userId','expires']);

export const UserScalarFieldEnumSchema = z.enum(['id','name','email','emailVerified','image','credits','phone_number','office_address','office_city','office_state','office_zip','business_website','cim_cover_email']);

export const VerificationTokenScalarFieldEnumSchema = z.enum(['identifier','token','expires']);

export const CheckoutSessionScalarFieldEnumSchema = z.enum(['id','stripe_session_id','user_id','credited','created_at','updated_at']);

export const DocumentTextScalarFieldEnumSchema = z.enum(['id','type','page_number','file_id','project_id','text','data','table_start_page_number','document_type','chain_of_thought_uuid','created_at','updated_at']);

export const MetaDataScalarFieldEnumSchema = z.enum(['project_id','key','value','chain_of_thought_uuid','created_at','updated_at']);

export const UserSettingScalarFieldEnumSchema = z.enum(['user_id','key','value','created_at','updated_at']);

export const GenDocSectionScalarFieldEnumSchema = z.enum(['id','project_id','sort_order','title','narrative','sources','charts','markdown_content','structured_content','chain_of_thought_uuid','created_at','updated_at']);

export const AICallScalarFieldEnumSchema = z.enum(['id','chain_of_thought_uuid','version','purpose','prompt','response','project_id','user_id','duration_ms','created_at']);

export const AnswerScalarFieldEnumSchema = z.enum(['answer_id','project_id','question_key','section','rephrased_question','answer_type','distance_to_original_question','value','chain_of_thought_uuid','created_at','updated_at']);

export const ImageScalarFieldEnumSchema = z.enum(['id','file_id','width','height','is_photo','image_category','upload_source','created_at','updated_at']);

export const SortOrderSchema = z.enum(['asc','desc']);

export const JsonNullValueInputSchema = z.enum(['JsonNull',]).transform((value) => (value === 'JsonNull' ? Prisma.JsonNull : value));

export const NullableJsonNullValueInputSchema = z.enum(['DbNull','JsonNull',]).transform((value) => value === 'JsonNull' ? Prisma.JsonNull : value === 'DbNull' ? Prisma.DbNull : value);

export const QueryModeSchema = z.enum(['default','insensitive']);

export const NullsOrderSchema = z.enum(['first','last']);

export const JsonNullValueFilterSchema = z.enum(['DbNull','JsonNull','AnyNull',]).transform((value) => value === 'JsonNull' ? Prisma.JsonNull : value === 'DbNull' ? Prisma.JsonNull : value === 'AnyNull' ? Prisma.AnyNull : value);

export const ProjectStateSchema = z.enum(['CREATED','INDEXING','QUESTION_ANSWER_CACHING','WRITING','READY']);

export type ProjectStateType = `${z.infer<typeof ProjectStateSchema>}`

export const TextChunkTypeSchema = z.enum(['PDF_PAGE','PDF_PAGE_SECTION','PDF_TABLE_DIMENSION_DESCRIPTION','EXCEL_SHEET_SUMMARY','EXCEL_METADATA_SUMMARY','EXCEL_TABLE_SUMMARY','EXCEL_DIMENSION_DESCRIPTION']);

export type TextChunkTypeType = `${z.infer<typeof TextChunkTypeSchema>}`

export const DocumentTypeSchema = z.enum(['INCOME_STATEMENT','BALANCE_SHEET','OTHER_TYPE']);

export type DocumentTypeType = `${z.infer<typeof DocumentTypeSchema>}`

export const ImageUploadSourceSchema = z.enum(['CONTEXTUAL_UPLOAD','FILE_DUMP']);

export type ImageUploadSourceType = `${z.infer<typeof ImageUploadSourceSchema>}`

/////////////////////////////////////////
// MODELS
/////////////////////////////////////////

/////////////////////////////////////////
// TEXT CHUNK SCHEMA
/////////////////////////////////////////

export const TextChunkSchema = z.object({
  type: TextChunkTypeSchema,
  id: z.number().int(),
  text: z.string(),
  document_text_id: z.number().int().nullable(),
  file_id: z.number().int(),
  project_id: z.number().int(),
  created_at: z.coerce.date(),
})

export type TextChunk = z.infer<typeof TextChunkSchema>

/////////////////////////////////////////
// PROJECT SCHEMA
/////////////////////////////////////////

export const ProjectSchema = z.object({
  state: ProjectStateSchema,
  id: z.number().int(),
  name: z.string(),
  user_id: z.string(),
  website_url: z.string(),
  seller_logo_id: z.string().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
})

export type Project = z.infer<typeof ProjectSchema>

/////////////////////////////////////////
// FOLDER SCHEMA
/////////////////////////////////////////

export const FolderSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  parent_id: z.number().int().nullable(),
  sharepoint_id: z.string(),
  project_id: z.number().int(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
})

export type Folder = z.infer<typeof FolderSchema>

/////////////////////////////////////////
// FILE SCHEMA
/////////////////////////////////////////

export const FileSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int(),
  sharepoint_id: z.string(),
  project_id: z.number().int(),
  folder_id: z.number().int(),
  source_file_id: z.number().int().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  chain_of_thought_uuid: z.string().nullable(),
})

export type File = z.infer<typeof FileSchema>

/////////////////////////////////////////
// LOG EVENT SCHEMA
/////////////////////////////////////////

export const LogEventSchema = z.object({
  id: z.string().cuid(),
  event_type: z.string(),
  message: z.string().nullable(),
  data: JsonValueSchema,
  user_id: z.string().nullable(),
  event_time: z.coerce.date(),
})

export type LogEvent = z.infer<typeof LogEventSchema>

/////////////////////////////////////////
// ACCOUNT SCHEMA
/////////////////////////////////////////

export const AccountSchema = z.object({
  id: z.string().cuid(),
  userId: z.string(),
  type: z.string(),
  provider: z.string(),
  providerAccountId: z.string(),
  refresh_token: z.string().nullable(),
  access_token: z.string().nullable(),
  expires_at: z.number().int().nullable(),
  token_type: z.string().nullable(),
  scope: z.string().nullable(),
  id_token: z.string().nullable(),
  session_state: z.string().nullable(),
  refresh_token_expires_in: z.number().int().nullable(),
})

export type Account = z.infer<typeof AccountSchema>

/////////////////////////////////////////
// SESSION SCHEMA
/////////////////////////////////////////

export const SessionSchema = z.object({
  id: z.string().cuid(),
  sessionToken: z.string(),
  userId: z.string(),
  expires: z.coerce.date(),
})

export type Session = z.infer<typeof SessionSchema>

/////////////////////////////////////////
// USER SCHEMA
/////////////////////////////////////////

export const UserSchema = z.object({
  id: z.string().cuid(),
  name: z.string().nullable(),
  email: z.string().nullable(),
  emailVerified: z.coerce.date().nullable(),
  image: z.string().nullable(),
  credits: z.number().int(),
  phone_number: z.string().nullable(),
  office_address: z.string().nullable(),
  office_city: z.string().nullable(),
  office_state: z.string().nullable(),
  office_zip: z.string().nullable(),
  business_website: z.string().nullable(),
  cim_cover_email: z.string().nullable(),
})

export type User = z.infer<typeof UserSchema>

/////////////////////////////////////////
// VERIFICATION TOKEN SCHEMA
/////////////////////////////////////////

export const VerificationTokenSchema = z.object({
  identifier: z.string(),
  token: z.string(),
  expires: z.coerce.date(),
})

export type VerificationToken = z.infer<typeof VerificationTokenSchema>

/////////////////////////////////////////
// CHECKOUT SESSION SCHEMA
/////////////////////////////////////////

export const CheckoutSessionSchema = z.object({
  id: z.string().cuid(),
  stripe_session_id: z.string(),
  user_id: z.string(),
  credited: z.boolean(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
})

export type CheckoutSession = z.infer<typeof CheckoutSessionSchema>

/////////////////////////////////////////
// DOCUMENT TEXT SCHEMA
/////////////////////////////////////////

export const DocumentTextSchema = z.object({
  document_type: DocumentTypeSchema.nullable(),
  id: z.number().int(),
  type: z.string(),
  page_number: z.number().int(),
  file_id: z.number().int(),
  project_id: z.number().int(),
  text: z.string(),
  data: JsonValueSchema,
  table_start_page_number: z.number().int().nullable(),
  chain_of_thought_uuid: z.string().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
})

export type DocumentText = z.infer<typeof DocumentTextSchema>

/////////////////////////////////////////
// META DATA SCHEMA
/////////////////////////////////////////

export const MetaDataSchema = z.object({
  project_id: z.number().int(),
  key: z.string(),
  value: JsonValueSchema,
  chain_of_thought_uuid: z.string().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
})

export type MetaData = z.infer<typeof MetaDataSchema>

/////////////////////////////////////////
// USER SETTING SCHEMA
/////////////////////////////////////////

export const UserSettingSchema = z.object({
  user_id: z.string(),
  key: z.string(),
  value: JsonValueSchema,
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
})

export type UserSetting = z.infer<typeof UserSettingSchema>

/////////////////////////////////////////
// GEN DOC SECTION SCHEMA
/////////////////////////////////////////

export const GenDocSectionSchema = z.object({
  id: z.number().int(),
  project_id: z.number().int(),
  sort_order: z.number().int(),
  title: z.string(),
  narrative: z.string(),
  sources: JsonValueSchema.array(),
  charts: JsonValueSchema.array(),
  markdown_content: z.string().nullable(),
  structured_content: JsonValueSchema.nullable(),
  chain_of_thought_uuid: z.string().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
})

export type GenDocSection = z.infer<typeof GenDocSectionSchema>

/////////////////////////////////////////
// AI CALL SCHEMA
/////////////////////////////////////////

export const AICallSchema = z.object({
  id: z.number().int(),
  chain_of_thought_uuid: z.string(),
  version: z.number().int(),
  purpose: z.string(),
  prompt: JsonValueSchema,
  response: JsonValueSchema,
  project_id: z.number().int(),
  user_id: z.string(),
  duration_ms: z.number().int(),
  created_at: z.coerce.date(),
})

export type AICall = z.infer<typeof AICallSchema>

/////////////////////////////////////////
// ANSWER SCHEMA
/////////////////////////////////////////

export const AnswerSchema = z.object({
  answer_id: z.number().int(),
  project_id: z.number().int(),
  question_key: z.string(),
  section: z.string(),
  rephrased_question: z.string(),
  answer_type: z.string(),
  distance_to_original_question: z.number(),
  value: JsonValueSchema,
  chain_of_thought_uuid: z.string().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
})

export type Answer = z.infer<typeof AnswerSchema>

/////////////////////////////////////////
// IMAGE SCHEMA
/////////////////////////////////////////

export const ImageSchema = z.object({
  upload_source: ImageUploadSourceSchema,
  id: z.string().cuid(),
  file_id: z.number().int(),
  width: z.number().int(),
  height: z.number().int(),
  is_photo: z.boolean().nullable(),
  image_category: z.string().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
})

export type Image = z.infer<typeof ImageSchema>

/////////////////////////////////////////
// SELECT & INCLUDE
/////////////////////////////////////////

// TEXT CHUNK
//------------------------------------------------------

export const TextChunkIncludeSchema: z.ZodType<Prisma.TextChunkInclude> = z.object({
  document_text: z.union([z.boolean(),z.lazy(() => DocumentTextArgsSchema)]).optional(),
  file: z.union([z.boolean(),z.lazy(() => FileArgsSchema)]).optional(),
  project: z.union([z.boolean(),z.lazy(() => ProjectArgsSchema)]).optional(),
}).strict()

export const TextChunkArgsSchema: z.ZodType<Prisma.TextChunkDefaultArgs> = z.object({
  select: z.lazy(() => TextChunkSelectSchema).optional(),
  include: z.lazy(() => TextChunkIncludeSchema).optional(),
}).strict();

export const TextChunkSelectSchema: z.ZodType<Prisma.TextChunkSelect> = z.object({
  id: z.boolean().optional(),
  text: z.boolean().optional(),
  type: z.boolean().optional(),
  document_text_id: z.boolean().optional(),
  file_id: z.boolean().optional(),
  project_id: z.boolean().optional(),
  created_at: z.boolean().optional(),
  document_text: z.union([z.boolean(),z.lazy(() => DocumentTextArgsSchema)]).optional(),
  file: z.union([z.boolean(),z.lazy(() => FileArgsSchema)]).optional(),
  project: z.union([z.boolean(),z.lazy(() => ProjectArgsSchema)]).optional(),
}).strict()

// PROJECT
//------------------------------------------------------

export const ProjectIncludeSchema: z.ZodType<Prisma.ProjectInclude> = z.object({
  user: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
  seller_logo: z.union([z.boolean(),z.lazy(() => ImageArgsSchema)]).optional(),
  text_chunk: z.union([z.boolean(),z.lazy(() => TextChunkFindManyArgsSchema)]).optional(),
  folder: z.union([z.boolean(),z.lazy(() => FolderFindManyArgsSchema)]).optional(),
  file: z.union([z.boolean(),z.lazy(() => FileFindManyArgsSchema)]).optional(),
  documentText: z.union([z.boolean(),z.lazy(() => DocumentTextFindManyArgsSchema)]).optional(),
  genDocSections: z.union([z.boolean(),z.lazy(() => GenDocSectionFindManyArgsSchema)]).optional(),
  metaData: z.union([z.boolean(),z.lazy(() => MetaDataFindManyArgsSchema)]).optional(),
  answers: z.union([z.boolean(),z.lazy(() => AnswerFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => ProjectCountOutputTypeArgsSchema)]).optional(),
}).strict()

export const ProjectArgsSchema: z.ZodType<Prisma.ProjectDefaultArgs> = z.object({
  select: z.lazy(() => ProjectSelectSchema).optional(),
  include: z.lazy(() => ProjectIncludeSchema).optional(),
}).strict();

export const ProjectCountOutputTypeArgsSchema: z.ZodType<Prisma.ProjectCountOutputTypeDefaultArgs> = z.object({
  select: z.lazy(() => ProjectCountOutputTypeSelectSchema).nullish(),
}).strict();

export const ProjectCountOutputTypeSelectSchema: z.ZodType<Prisma.ProjectCountOutputTypeSelect> = z.object({
  text_chunk: z.boolean().optional(),
  folder: z.boolean().optional(),
  file: z.boolean().optional(),
  documentText: z.boolean().optional(),
  genDocSections: z.boolean().optional(),
  metaData: z.boolean().optional(),
  answers: z.boolean().optional(),
}).strict();

export const ProjectSelectSchema: z.ZodType<Prisma.ProjectSelect> = z.object({
  id: z.boolean().optional(),
  name: z.boolean().optional(),
  user_id: z.boolean().optional(),
  state: z.boolean().optional(),
  website_url: z.boolean().optional(),
  seller_logo_id: z.boolean().optional(),
  created_at: z.boolean().optional(),
  updated_at: z.boolean().optional(),
  user: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
  seller_logo: z.union([z.boolean(),z.lazy(() => ImageArgsSchema)]).optional(),
  text_chunk: z.union([z.boolean(),z.lazy(() => TextChunkFindManyArgsSchema)]).optional(),
  folder: z.union([z.boolean(),z.lazy(() => FolderFindManyArgsSchema)]).optional(),
  file: z.union([z.boolean(),z.lazy(() => FileFindManyArgsSchema)]).optional(),
  documentText: z.union([z.boolean(),z.lazy(() => DocumentTextFindManyArgsSchema)]).optional(),
  genDocSections: z.union([z.boolean(),z.lazy(() => GenDocSectionFindManyArgsSchema)]).optional(),
  metaData: z.union([z.boolean(),z.lazy(() => MetaDataFindManyArgsSchema)]).optional(),
  answers: z.union([z.boolean(),z.lazy(() => AnswerFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => ProjectCountOutputTypeArgsSchema)]).optional(),
}).strict()

// FOLDER
//------------------------------------------------------

export const FolderIncludeSchema: z.ZodType<Prisma.FolderInclude> = z.object({
  project: z.union([z.boolean(),z.lazy(() => ProjectArgsSchema)]).optional(),
  files: z.union([z.boolean(),z.lazy(() => FileFindManyArgsSchema)]).optional(),
  folders: z.union([z.boolean(),z.lazy(() => FolderFindManyArgsSchema)]).optional(),
  parent: z.union([z.boolean(),z.lazy(() => FolderArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => FolderCountOutputTypeArgsSchema)]).optional(),
}).strict()

export const FolderArgsSchema: z.ZodType<Prisma.FolderDefaultArgs> = z.object({
  select: z.lazy(() => FolderSelectSchema).optional(),
  include: z.lazy(() => FolderIncludeSchema).optional(),
}).strict();

export const FolderCountOutputTypeArgsSchema: z.ZodType<Prisma.FolderCountOutputTypeDefaultArgs> = z.object({
  select: z.lazy(() => FolderCountOutputTypeSelectSchema).nullish(),
}).strict();

export const FolderCountOutputTypeSelectSchema: z.ZodType<Prisma.FolderCountOutputTypeSelect> = z.object({
  files: z.boolean().optional(),
  folders: z.boolean().optional(),
}).strict();

export const FolderSelectSchema: z.ZodType<Prisma.FolderSelect> = z.object({
  id: z.boolean().optional(),
  name: z.boolean().optional(),
  parent_id: z.boolean().optional(),
  sharepoint_id: z.boolean().optional(),
  project_id: z.boolean().optional(),
  created_at: z.boolean().optional(),
  updated_at: z.boolean().optional(),
  project: z.union([z.boolean(),z.lazy(() => ProjectArgsSchema)]).optional(),
  files: z.union([z.boolean(),z.lazy(() => FileFindManyArgsSchema)]).optional(),
  folders: z.union([z.boolean(),z.lazy(() => FolderFindManyArgsSchema)]).optional(),
  parent: z.union([z.boolean(),z.lazy(() => FolderArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => FolderCountOutputTypeArgsSchema)]).optional(),
}).strict()

// FILE
//------------------------------------------------------

export const FileIncludeSchema: z.ZodType<Prisma.FileInclude> = z.object({
  project: z.union([z.boolean(),z.lazy(() => ProjectArgsSchema)]).optional(),
  folder: z.union([z.boolean(),z.lazy(() => FolderArgsSchema)]).optional(),
  chunks: z.union([z.boolean(),z.lazy(() => TextChunkFindManyArgsSchema)]).optional(),
  documentText: z.union([z.boolean(),z.lazy(() => DocumentTextFindManyArgsSchema)]).optional(),
  image: z.union([z.boolean(),z.lazy(() => ImageFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => FileCountOutputTypeArgsSchema)]).optional(),
}).strict()

export const FileArgsSchema: z.ZodType<Prisma.FileDefaultArgs> = z.object({
  select: z.lazy(() => FileSelectSchema).optional(),
  include: z.lazy(() => FileIncludeSchema).optional(),
}).strict();

export const FileCountOutputTypeArgsSchema: z.ZodType<Prisma.FileCountOutputTypeDefaultArgs> = z.object({
  select: z.lazy(() => FileCountOutputTypeSelectSchema).nullish(),
}).strict();

export const FileCountOutputTypeSelectSchema: z.ZodType<Prisma.FileCountOutputTypeSelect> = z.object({
  chunks: z.boolean().optional(),
  documentText: z.boolean().optional(),
  image: z.boolean().optional(),
}).strict();

export const FileSelectSchema: z.ZodType<Prisma.FileSelect> = z.object({
  id: z.boolean().optional(),
  name: z.boolean().optional(),
  mime_type: z.boolean().optional(),
  size_bytes: z.boolean().optional(),
  sharepoint_id: z.boolean().optional(),
  project_id: z.boolean().optional(),
  folder_id: z.boolean().optional(),
  source_file_id: z.boolean().optional(),
  created_at: z.boolean().optional(),
  updated_at: z.boolean().optional(),
  chain_of_thought_uuid: z.boolean().optional(),
  project: z.union([z.boolean(),z.lazy(() => ProjectArgsSchema)]).optional(),
  folder: z.union([z.boolean(),z.lazy(() => FolderArgsSchema)]).optional(),
  chunks: z.union([z.boolean(),z.lazy(() => TextChunkFindManyArgsSchema)]).optional(),
  documentText: z.union([z.boolean(),z.lazy(() => DocumentTextFindManyArgsSchema)]).optional(),
  image: z.union([z.boolean(),z.lazy(() => ImageFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => FileCountOutputTypeArgsSchema)]).optional(),
}).strict()

// LOG EVENT
//------------------------------------------------------

export const LogEventSelectSchema: z.ZodType<Prisma.LogEventSelect> = z.object({
  id: z.boolean().optional(),
  event_type: z.boolean().optional(),
  message: z.boolean().optional(),
  data: z.boolean().optional(),
  user_id: z.boolean().optional(),
  event_time: z.boolean().optional(),
}).strict()

// ACCOUNT
//------------------------------------------------------

export const AccountIncludeSchema: z.ZodType<Prisma.AccountInclude> = z.object({
  user: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
}).strict()

export const AccountArgsSchema: z.ZodType<Prisma.AccountDefaultArgs> = z.object({
  select: z.lazy(() => AccountSelectSchema).optional(),
  include: z.lazy(() => AccountIncludeSchema).optional(),
}).strict();

export const AccountSelectSchema: z.ZodType<Prisma.AccountSelect> = z.object({
  id: z.boolean().optional(),
  userId: z.boolean().optional(),
  type: z.boolean().optional(),
  provider: z.boolean().optional(),
  providerAccountId: z.boolean().optional(),
  refresh_token: z.boolean().optional(),
  access_token: z.boolean().optional(),
  expires_at: z.boolean().optional(),
  token_type: z.boolean().optional(),
  scope: z.boolean().optional(),
  id_token: z.boolean().optional(),
  session_state: z.boolean().optional(),
  refresh_token_expires_in: z.boolean().optional(),
  user: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
}).strict()

// SESSION
//------------------------------------------------------

export const SessionIncludeSchema: z.ZodType<Prisma.SessionInclude> = z.object({
  user: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
}).strict()

export const SessionArgsSchema: z.ZodType<Prisma.SessionDefaultArgs> = z.object({
  select: z.lazy(() => SessionSelectSchema).optional(),
  include: z.lazy(() => SessionIncludeSchema).optional(),
}).strict();

export const SessionSelectSchema: z.ZodType<Prisma.SessionSelect> = z.object({
  id: z.boolean().optional(),
  sessionToken: z.boolean().optional(),
  userId: z.boolean().optional(),
  expires: z.boolean().optional(),
  user: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
}).strict()

// USER
//------------------------------------------------------

export const UserIncludeSchema: z.ZodType<Prisma.UserInclude> = z.object({
  accounts: z.union([z.boolean(),z.lazy(() => AccountFindManyArgsSchema)]).optional(),
  sessions: z.union([z.boolean(),z.lazy(() => SessionFindManyArgsSchema)]).optional(),
  projects: z.union([z.boolean(),z.lazy(() => ProjectFindManyArgsSchema)]).optional(),
  checkout_sessions: z.union([z.boolean(),z.lazy(() => CheckoutSessionFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => UserCountOutputTypeArgsSchema)]).optional(),
}).strict()

export const UserArgsSchema: z.ZodType<Prisma.UserDefaultArgs> = z.object({
  select: z.lazy(() => UserSelectSchema).optional(),
  include: z.lazy(() => UserIncludeSchema).optional(),
}).strict();

export const UserCountOutputTypeArgsSchema: z.ZodType<Prisma.UserCountOutputTypeDefaultArgs> = z.object({
  select: z.lazy(() => UserCountOutputTypeSelectSchema).nullish(),
}).strict();

export const UserCountOutputTypeSelectSchema: z.ZodType<Prisma.UserCountOutputTypeSelect> = z.object({
  accounts: z.boolean().optional(),
  sessions: z.boolean().optional(),
  projects: z.boolean().optional(),
  checkout_sessions: z.boolean().optional(),
}).strict();

export const UserSelectSchema: z.ZodType<Prisma.UserSelect> = z.object({
  id: z.boolean().optional(),
  name: z.boolean().optional(),
  email: z.boolean().optional(),
  emailVerified: z.boolean().optional(),
  image: z.boolean().optional(),
  credits: z.boolean().optional(),
  phone_number: z.boolean().optional(),
  office_address: z.boolean().optional(),
  office_city: z.boolean().optional(),
  office_state: z.boolean().optional(),
  office_zip: z.boolean().optional(),
  business_website: z.boolean().optional(),
  cim_cover_email: z.boolean().optional(),
  accounts: z.union([z.boolean(),z.lazy(() => AccountFindManyArgsSchema)]).optional(),
  sessions: z.union([z.boolean(),z.lazy(() => SessionFindManyArgsSchema)]).optional(),
  projects: z.union([z.boolean(),z.lazy(() => ProjectFindManyArgsSchema)]).optional(),
  checkout_sessions: z.union([z.boolean(),z.lazy(() => CheckoutSessionFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => UserCountOutputTypeArgsSchema)]).optional(),
}).strict()

// VERIFICATION TOKEN
//------------------------------------------------------

export const VerificationTokenSelectSchema: z.ZodType<Prisma.VerificationTokenSelect> = z.object({
  identifier: z.boolean().optional(),
  token: z.boolean().optional(),
  expires: z.boolean().optional(),
}).strict()

// CHECKOUT SESSION
//------------------------------------------------------

export const CheckoutSessionIncludeSchema: z.ZodType<Prisma.CheckoutSessionInclude> = z.object({
  user: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
}).strict()

export const CheckoutSessionArgsSchema: z.ZodType<Prisma.CheckoutSessionDefaultArgs> = z.object({
  select: z.lazy(() => CheckoutSessionSelectSchema).optional(),
  include: z.lazy(() => CheckoutSessionIncludeSchema).optional(),
}).strict();

export const CheckoutSessionSelectSchema: z.ZodType<Prisma.CheckoutSessionSelect> = z.object({
  id: z.boolean().optional(),
  stripe_session_id: z.boolean().optional(),
  user_id: z.boolean().optional(),
  credited: z.boolean().optional(),
  created_at: z.boolean().optional(),
  updated_at: z.boolean().optional(),
  user: z.union([z.boolean(),z.lazy(() => UserArgsSchema)]).optional(),
}).strict()

// DOCUMENT TEXT
//------------------------------------------------------

export const DocumentTextIncludeSchema: z.ZodType<Prisma.DocumentTextInclude> = z.object({
  file: z.union([z.boolean(),z.lazy(() => FileArgsSchema)]).optional(),
  project: z.union([z.boolean(),z.lazy(() => ProjectArgsSchema)]).optional(),
  chunks: z.union([z.boolean(),z.lazy(() => TextChunkFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => DocumentTextCountOutputTypeArgsSchema)]).optional(),
}).strict()

export const DocumentTextArgsSchema: z.ZodType<Prisma.DocumentTextDefaultArgs> = z.object({
  select: z.lazy(() => DocumentTextSelectSchema).optional(),
  include: z.lazy(() => DocumentTextIncludeSchema).optional(),
}).strict();

export const DocumentTextCountOutputTypeArgsSchema: z.ZodType<Prisma.DocumentTextCountOutputTypeDefaultArgs> = z.object({
  select: z.lazy(() => DocumentTextCountOutputTypeSelectSchema).nullish(),
}).strict();

export const DocumentTextCountOutputTypeSelectSchema: z.ZodType<Prisma.DocumentTextCountOutputTypeSelect> = z.object({
  chunks: z.boolean().optional(),
}).strict();

export const DocumentTextSelectSchema: z.ZodType<Prisma.DocumentTextSelect> = z.object({
  id: z.boolean().optional(),
  type: z.boolean().optional(),
  page_number: z.boolean().optional(),
  file_id: z.boolean().optional(),
  project_id: z.boolean().optional(),
  text: z.boolean().optional(),
  data: z.boolean().optional(),
  table_start_page_number: z.boolean().optional(),
  document_type: z.boolean().optional(),
  chain_of_thought_uuid: z.boolean().optional(),
  created_at: z.boolean().optional(),
  updated_at: z.boolean().optional(),
  file: z.union([z.boolean(),z.lazy(() => FileArgsSchema)]).optional(),
  project: z.union([z.boolean(),z.lazy(() => ProjectArgsSchema)]).optional(),
  chunks: z.union([z.boolean(),z.lazy(() => TextChunkFindManyArgsSchema)]).optional(),
  _count: z.union([z.boolean(),z.lazy(() => DocumentTextCountOutputTypeArgsSchema)]).optional(),
}).strict()

// META DATA
//------------------------------------------------------

export const MetaDataIncludeSchema: z.ZodType<Prisma.MetaDataInclude> = z.object({
  project: z.union([z.boolean(),z.lazy(() => ProjectArgsSchema)]).optional(),
}).strict()

export const MetaDataArgsSchema: z.ZodType<Prisma.MetaDataDefaultArgs> = z.object({
  select: z.lazy(() => MetaDataSelectSchema).optional(),
  include: z.lazy(() => MetaDataIncludeSchema).optional(),
}).strict();

export const MetaDataSelectSchema: z.ZodType<Prisma.MetaDataSelect> = z.object({
  project_id: z.boolean().optional(),
  key: z.boolean().optional(),
  value: z.boolean().optional(),
  chain_of_thought_uuid: z.boolean().optional(),
  created_at: z.boolean().optional(),
  updated_at: z.boolean().optional(),
  project: z.union([z.boolean(),z.lazy(() => ProjectArgsSchema)]).optional(),
}).strict()

// USER SETTING
//------------------------------------------------------

export const UserSettingSelectSchema: z.ZodType<Prisma.UserSettingSelect> = z.object({
  user_id: z.boolean().optional(),
  key: z.boolean().optional(),
  value: z.boolean().optional(),
  created_at: z.boolean().optional(),
  updated_at: z.boolean().optional(),
}).strict()

// GEN DOC SECTION
//------------------------------------------------------

export const GenDocSectionIncludeSchema: z.ZodType<Prisma.GenDocSectionInclude> = z.object({
  project: z.union([z.boolean(),z.lazy(() => ProjectArgsSchema)]).optional(),
}).strict()

export const GenDocSectionArgsSchema: z.ZodType<Prisma.GenDocSectionDefaultArgs> = z.object({
  select: z.lazy(() => GenDocSectionSelectSchema).optional(),
  include: z.lazy(() => GenDocSectionIncludeSchema).optional(),
}).strict();

export const GenDocSectionSelectSchema: z.ZodType<Prisma.GenDocSectionSelect> = z.object({
  id: z.boolean().optional(),
  project_id: z.boolean().optional(),
  sort_order: z.boolean().optional(),
  title: z.boolean().optional(),
  narrative: z.boolean().optional(),
  sources: z.boolean().optional(),
  charts: z.boolean().optional(),
  markdown_content: z.boolean().optional(),
  structured_content: z.boolean().optional(),
  chain_of_thought_uuid: z.boolean().optional(),
  created_at: z.boolean().optional(),
  updated_at: z.boolean().optional(),
  project: z.union([z.boolean(),z.lazy(() => ProjectArgsSchema)]).optional(),
}).strict()

// AI CALL
//------------------------------------------------------

export const AICallSelectSchema: z.ZodType<Prisma.AICallSelect> = z.object({
  id: z.boolean().optional(),
  chain_of_thought_uuid: z.boolean().optional(),
  version: z.boolean().optional(),
  purpose: z.boolean().optional(),
  prompt: z.boolean().optional(),
  response: z.boolean().optional(),
  project_id: z.boolean().optional(),
  user_id: z.boolean().optional(),
  duration_ms: z.boolean().optional(),
  created_at: z.boolean().optional(),
}).strict()

// ANSWER
//------------------------------------------------------

export const AnswerIncludeSchema: z.ZodType<Prisma.AnswerInclude> = z.object({
  project: z.union([z.boolean(),z.lazy(() => ProjectArgsSchema)]).optional(),
}).strict()

export const AnswerArgsSchema: z.ZodType<Prisma.AnswerDefaultArgs> = z.object({
  select: z.lazy(() => AnswerSelectSchema).optional(),
  include: z.lazy(() => AnswerIncludeSchema).optional(),
}).strict();

export const AnswerSelectSchema: z.ZodType<Prisma.AnswerSelect> = z.object({
  answer_id: z.boolean().optional(),
  project_id: z.boolean().optional(),
  question_key: z.boolean().optional(),
  section: z.boolean().optional(),
  rephrased_question: z.boolean().optional(),
  answer_type: z.boolean().optional(),
  distance_to_original_question: z.boolean().optional(),
  value: z.boolean().optional(),
  chain_of_thought_uuid: z.boolean().optional(),
  created_at: z.boolean().optional(),
  updated_at: z.boolean().optional(),
  project: z.union([z.boolean(),z.lazy(() => ProjectArgsSchema)]).optional(),
}).strict()

// IMAGE
//------------------------------------------------------

export const ImageIncludeSchema: z.ZodType<Prisma.ImageInclude> = z.object({
  file: z.union([z.boolean(),z.lazy(() => FileArgsSchema)]).optional(),
  logo_for_project: z.union([z.boolean(),z.lazy(() => ProjectArgsSchema)]).optional(),
}).strict()

export const ImageArgsSchema: z.ZodType<Prisma.ImageDefaultArgs> = z.object({
  select: z.lazy(() => ImageSelectSchema).optional(),
  include: z.lazy(() => ImageIncludeSchema).optional(),
}).strict();

export const ImageSelectSchema: z.ZodType<Prisma.ImageSelect> = z.object({
  id: z.boolean().optional(),
  file_id: z.boolean().optional(),
  width: z.boolean().optional(),
  height: z.boolean().optional(),
  is_photo: z.boolean().optional(),
  image_category: z.boolean().optional(),
  upload_source: z.boolean().optional(),
  created_at: z.boolean().optional(),
  updated_at: z.boolean().optional(),
  file: z.union([z.boolean(),z.lazy(() => FileArgsSchema)]).optional(),
  logo_for_project: z.union([z.boolean(),z.lazy(() => ProjectArgsSchema)]).optional(),
}).strict()


/////////////////////////////////////////
// INPUT TYPES
/////////////////////////////////////////

export const TextChunkWhereInputSchema: z.ZodType<Prisma.TextChunkWhereInput> = z.object({
  AND: z.union([ z.lazy(() => TextChunkWhereInputSchema),z.lazy(() => TextChunkWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => TextChunkWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => TextChunkWhereInputSchema),z.lazy(() => TextChunkWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  text: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  type: z.union([ z.lazy(() => EnumTextChunkTypeFilterSchema),z.lazy(() => TextChunkTypeSchema) ]).optional(),
  document_text_id: z.union([ z.lazy(() => IntNullableFilterSchema),z.number() ]).optional().nullable(),
  file_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  document_text: z.union([ z.lazy(() => DocumentTextNullableRelationFilterSchema),z.lazy(() => DocumentTextWhereInputSchema) ]).optional().nullable(),
  file: z.union([ z.lazy(() => FileRelationFilterSchema),z.lazy(() => FileWhereInputSchema) ]).optional(),
  project: z.union([ z.lazy(() => ProjectRelationFilterSchema),z.lazy(() => ProjectWhereInputSchema) ]).optional(),
}).strict();

export const TextChunkOrderByWithRelationInputSchema: z.ZodType<Prisma.TextChunkOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  text: z.lazy(() => SortOrderSchema).optional(),
  type: z.lazy(() => SortOrderSchema).optional(),
  document_text_id: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  file_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  document_text: z.lazy(() => DocumentTextOrderByWithRelationInputSchema).optional(),
  file: z.lazy(() => FileOrderByWithRelationInputSchema).optional(),
  project: z.lazy(() => ProjectOrderByWithRelationInputSchema).optional()
}).strict();

export const TextChunkWhereUniqueInputSchema: z.ZodType<Prisma.TextChunkWhereUniqueInput> = z.object({
  id: z.number().int()
})
.and(z.object({
  id: z.number().int().optional(),
  AND: z.union([ z.lazy(() => TextChunkWhereInputSchema),z.lazy(() => TextChunkWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => TextChunkWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => TextChunkWhereInputSchema),z.lazy(() => TextChunkWhereInputSchema).array() ]).optional(),
  text: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  type: z.union([ z.lazy(() => EnumTextChunkTypeFilterSchema),z.lazy(() => TextChunkTypeSchema) ]).optional(),
  document_text_id: z.union([ z.lazy(() => IntNullableFilterSchema),z.number().int() ]).optional().nullable(),
  file_id: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  document_text: z.union([ z.lazy(() => DocumentTextNullableRelationFilterSchema),z.lazy(() => DocumentTextWhereInputSchema) ]).optional().nullable(),
  file: z.union([ z.lazy(() => FileRelationFilterSchema),z.lazy(() => FileWhereInputSchema) ]).optional(),
  project: z.union([ z.lazy(() => ProjectRelationFilterSchema),z.lazy(() => ProjectWhereInputSchema) ]).optional(),
}).strict());

export const TextChunkOrderByWithAggregationInputSchema: z.ZodType<Prisma.TextChunkOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  text: z.lazy(() => SortOrderSchema).optional(),
  type: z.lazy(() => SortOrderSchema).optional(),
  document_text_id: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  file_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => TextChunkCountOrderByAggregateInputSchema).optional(),
  _avg: z.lazy(() => TextChunkAvgOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => TextChunkMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => TextChunkMinOrderByAggregateInputSchema).optional(),
  _sum: z.lazy(() => TextChunkSumOrderByAggregateInputSchema).optional()
}).strict();

export const TextChunkScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.TextChunkScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => TextChunkScalarWhereWithAggregatesInputSchema),z.lazy(() => TextChunkScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => TextChunkScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => TextChunkScalarWhereWithAggregatesInputSchema),z.lazy(() => TextChunkScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  text: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  type: z.union([ z.lazy(() => EnumTextChunkTypeWithAggregatesFilterSchema),z.lazy(() => TextChunkTypeSchema) ]).optional(),
  document_text_id: z.union([ z.lazy(() => IntNullableWithAggregatesFilterSchema),z.number() ]).optional().nullable(),
  file_id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  project_id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  created_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const ProjectWhereInputSchema: z.ZodType<Prisma.ProjectWhereInput> = z.object({
  AND: z.union([ z.lazy(() => ProjectWhereInputSchema),z.lazy(() => ProjectWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => ProjectWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => ProjectWhereInputSchema),z.lazy(() => ProjectWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  name: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  user_id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  state: z.union([ z.lazy(() => EnumProjectStateFilterSchema),z.lazy(() => ProjectStateSchema) ]).optional(),
  website_url: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  seller_logo_id: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  user: z.union([ z.lazy(() => UserRelationFilterSchema),z.lazy(() => UserWhereInputSchema) ]).optional(),
  seller_logo: z.union([ z.lazy(() => ImageNullableRelationFilterSchema),z.lazy(() => ImageWhereInputSchema) ]).optional().nullable(),
  text_chunk: z.lazy(() => TextChunkListRelationFilterSchema).optional(),
  folder: z.lazy(() => FolderListRelationFilterSchema).optional(),
  file: z.lazy(() => FileListRelationFilterSchema).optional(),
  documentText: z.lazy(() => DocumentTextListRelationFilterSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionListRelationFilterSchema).optional(),
  metaData: z.lazy(() => MetaDataListRelationFilterSchema).optional(),
  answers: z.lazy(() => AnswerListRelationFilterSchema).optional()
}).strict();

export const ProjectOrderByWithRelationInputSchema: z.ZodType<Prisma.ProjectOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  user_id: z.lazy(() => SortOrderSchema).optional(),
  state: z.lazy(() => SortOrderSchema).optional(),
  website_url: z.lazy(() => SortOrderSchema).optional(),
  seller_logo_id: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  user: z.lazy(() => UserOrderByWithRelationInputSchema).optional(),
  seller_logo: z.lazy(() => ImageOrderByWithRelationInputSchema).optional(),
  text_chunk: z.lazy(() => TextChunkOrderByRelationAggregateInputSchema).optional(),
  folder: z.lazy(() => FolderOrderByRelationAggregateInputSchema).optional(),
  file: z.lazy(() => FileOrderByRelationAggregateInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextOrderByRelationAggregateInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionOrderByRelationAggregateInputSchema).optional(),
  metaData: z.lazy(() => MetaDataOrderByRelationAggregateInputSchema).optional(),
  answers: z.lazy(() => AnswerOrderByRelationAggregateInputSchema).optional()
}).strict();

export const ProjectWhereUniqueInputSchema: z.ZodType<Prisma.ProjectWhereUniqueInput> = z.union([
  z.object({
    id: z.number().int(),
    seller_logo_id: z.string(),
    user_id_name: z.lazy(() => ProjectUser_idNameCompoundUniqueInputSchema)
  }),
  z.object({
    id: z.number().int(),
    seller_logo_id: z.string(),
  }),
  z.object({
    id: z.number().int(),
    user_id_name: z.lazy(() => ProjectUser_idNameCompoundUniqueInputSchema),
  }),
  z.object({
    id: z.number().int(),
  }),
  z.object({
    seller_logo_id: z.string(),
    user_id_name: z.lazy(() => ProjectUser_idNameCompoundUniqueInputSchema),
  }),
  z.object({
    seller_logo_id: z.string(),
  }),
  z.object({
    user_id_name: z.lazy(() => ProjectUser_idNameCompoundUniqueInputSchema),
  }),
])
.and(z.object({
  id: z.number().int().optional(),
  seller_logo_id: z.string().optional(),
  user_id_name: z.lazy(() => ProjectUser_idNameCompoundUniqueInputSchema).optional(),
  AND: z.union([ z.lazy(() => ProjectWhereInputSchema),z.lazy(() => ProjectWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => ProjectWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => ProjectWhereInputSchema),z.lazy(() => ProjectWhereInputSchema).array() ]).optional(),
  name: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  user_id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  state: z.union([ z.lazy(() => EnumProjectStateFilterSchema),z.lazy(() => ProjectStateSchema) ]).optional(),
  website_url: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  user: z.union([ z.lazy(() => UserRelationFilterSchema),z.lazy(() => UserWhereInputSchema) ]).optional(),
  seller_logo: z.union([ z.lazy(() => ImageNullableRelationFilterSchema),z.lazy(() => ImageWhereInputSchema) ]).optional().nullable(),
  text_chunk: z.lazy(() => TextChunkListRelationFilterSchema).optional(),
  folder: z.lazy(() => FolderListRelationFilterSchema).optional(),
  file: z.lazy(() => FileListRelationFilterSchema).optional(),
  documentText: z.lazy(() => DocumentTextListRelationFilterSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionListRelationFilterSchema).optional(),
  metaData: z.lazy(() => MetaDataListRelationFilterSchema).optional(),
  answers: z.lazy(() => AnswerListRelationFilterSchema).optional()
}).strict());

export const ProjectOrderByWithAggregationInputSchema: z.ZodType<Prisma.ProjectOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  user_id: z.lazy(() => SortOrderSchema).optional(),
  state: z.lazy(() => SortOrderSchema).optional(),
  website_url: z.lazy(() => SortOrderSchema).optional(),
  seller_logo_id: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => ProjectCountOrderByAggregateInputSchema).optional(),
  _avg: z.lazy(() => ProjectAvgOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => ProjectMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => ProjectMinOrderByAggregateInputSchema).optional(),
  _sum: z.lazy(() => ProjectSumOrderByAggregateInputSchema).optional()
}).strict();

export const ProjectScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.ProjectScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => ProjectScalarWhereWithAggregatesInputSchema),z.lazy(() => ProjectScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => ProjectScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => ProjectScalarWhereWithAggregatesInputSchema),z.lazy(() => ProjectScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  name: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  user_id: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  state: z.union([ z.lazy(() => EnumProjectStateWithAggregatesFilterSchema),z.lazy(() => ProjectStateSchema) ]).optional(),
  website_url: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  seller_logo_id: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const FolderWhereInputSchema: z.ZodType<Prisma.FolderWhereInput> = z.object({
  AND: z.union([ z.lazy(() => FolderWhereInputSchema),z.lazy(() => FolderWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => FolderWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => FolderWhereInputSchema),z.lazy(() => FolderWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  name: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  parent_id: z.union([ z.lazy(() => IntNullableFilterSchema),z.number() ]).optional().nullable(),
  sharepoint_id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  project: z.union([ z.lazy(() => ProjectRelationFilterSchema),z.lazy(() => ProjectWhereInputSchema) ]).optional(),
  files: z.lazy(() => FileListRelationFilterSchema).optional(),
  folders: z.lazy(() => FolderListRelationFilterSchema).optional(),
  parent: z.union([ z.lazy(() => FolderNullableRelationFilterSchema),z.lazy(() => FolderWhereInputSchema) ]).optional().nullable(),
}).strict();

export const FolderOrderByWithRelationInputSchema: z.ZodType<Prisma.FolderOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  parent_id: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  sharepoint_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  project: z.lazy(() => ProjectOrderByWithRelationInputSchema).optional(),
  files: z.lazy(() => FileOrderByRelationAggregateInputSchema).optional(),
  folders: z.lazy(() => FolderOrderByRelationAggregateInputSchema).optional(),
  parent: z.lazy(() => FolderOrderByWithRelationInputSchema).optional()
}).strict();

export const FolderWhereUniqueInputSchema: z.ZodType<Prisma.FolderWhereUniqueInput> = z.union([
  z.object({
    id: z.number().int(),
    project_id_parent_id_name: z.lazy(() => FolderProject_idParent_idNameCompoundUniqueInputSchema)
  }),
  z.object({
    id: z.number().int(),
  }),
  z.object({
    project_id_parent_id_name: z.lazy(() => FolderProject_idParent_idNameCompoundUniqueInputSchema),
  }),
])
.and(z.object({
  id: z.number().int().optional(),
  project_id_parent_id_name: z.lazy(() => FolderProject_idParent_idNameCompoundUniqueInputSchema).optional(),
  AND: z.union([ z.lazy(() => FolderWhereInputSchema),z.lazy(() => FolderWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => FolderWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => FolderWhereInputSchema),z.lazy(() => FolderWhereInputSchema).array() ]).optional(),
  name: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  parent_id: z.union([ z.lazy(() => IntNullableFilterSchema),z.number().int() ]).optional().nullable(),
  sharepoint_id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  project: z.union([ z.lazy(() => ProjectRelationFilterSchema),z.lazy(() => ProjectWhereInputSchema) ]).optional(),
  files: z.lazy(() => FileListRelationFilterSchema).optional(),
  folders: z.lazy(() => FolderListRelationFilterSchema).optional(),
  parent: z.union([ z.lazy(() => FolderNullableRelationFilterSchema),z.lazy(() => FolderWhereInputSchema) ]).optional().nullable(),
}).strict());

export const FolderOrderByWithAggregationInputSchema: z.ZodType<Prisma.FolderOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  parent_id: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  sharepoint_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => FolderCountOrderByAggregateInputSchema).optional(),
  _avg: z.lazy(() => FolderAvgOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => FolderMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => FolderMinOrderByAggregateInputSchema).optional(),
  _sum: z.lazy(() => FolderSumOrderByAggregateInputSchema).optional()
}).strict();

export const FolderScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.FolderScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => FolderScalarWhereWithAggregatesInputSchema),z.lazy(() => FolderScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => FolderScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => FolderScalarWhereWithAggregatesInputSchema),z.lazy(() => FolderScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  name: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  parent_id: z.union([ z.lazy(() => IntNullableWithAggregatesFilterSchema),z.number() ]).optional().nullable(),
  sharepoint_id: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  project_id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  created_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const FileWhereInputSchema: z.ZodType<Prisma.FileWhereInput> = z.object({
  AND: z.union([ z.lazy(() => FileWhereInputSchema),z.lazy(() => FileWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => FileWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => FileWhereInputSchema),z.lazy(() => FileWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  name: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  mime_type: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  size_bytes: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  sharepoint_id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  folder_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  source_file_id: z.union([ z.lazy(() => IntNullableFilterSchema),z.number() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidNullableFilterSchema),z.string() ]).optional().nullable(),
  project: z.union([ z.lazy(() => ProjectRelationFilterSchema),z.lazy(() => ProjectWhereInputSchema) ]).optional(),
  folder: z.union([ z.lazy(() => FolderRelationFilterSchema),z.lazy(() => FolderWhereInputSchema) ]).optional(),
  chunks: z.lazy(() => TextChunkListRelationFilterSchema).optional(),
  documentText: z.lazy(() => DocumentTextListRelationFilterSchema).optional(),
  image: z.lazy(() => ImageListRelationFilterSchema).optional()
}).strict();

export const FileOrderByWithRelationInputSchema: z.ZodType<Prisma.FileOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  mime_type: z.lazy(() => SortOrderSchema).optional(),
  size_bytes: z.lazy(() => SortOrderSchema).optional(),
  sharepoint_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  folder_id: z.lazy(() => SortOrderSchema).optional(),
  source_file_id: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  project: z.lazy(() => ProjectOrderByWithRelationInputSchema).optional(),
  folder: z.lazy(() => FolderOrderByWithRelationInputSchema).optional(),
  chunks: z.lazy(() => TextChunkOrderByRelationAggregateInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextOrderByRelationAggregateInputSchema).optional(),
  image: z.lazy(() => ImageOrderByRelationAggregateInputSchema).optional()
}).strict();

export const FileWhereUniqueInputSchema: z.ZodType<Prisma.FileWhereUniqueInput> = z.union([
  z.object({
    id: z.number().int(),
    folder_id_name: z.lazy(() => FileFolder_idNameCompoundUniqueInputSchema)
  }),
  z.object({
    id: z.number().int(),
  }),
  z.object({
    folder_id_name: z.lazy(() => FileFolder_idNameCompoundUniqueInputSchema),
  }),
])
.and(z.object({
  id: z.number().int().optional(),
  folder_id_name: z.lazy(() => FileFolder_idNameCompoundUniqueInputSchema).optional(),
  AND: z.union([ z.lazy(() => FileWhereInputSchema),z.lazy(() => FileWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => FileWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => FileWhereInputSchema),z.lazy(() => FileWhereInputSchema).array() ]).optional(),
  name: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  mime_type: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  size_bytes: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  sharepoint_id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  folder_id: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  source_file_id: z.union([ z.lazy(() => IntNullableFilterSchema),z.number().int() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidNullableFilterSchema),z.string() ]).optional().nullable(),
  project: z.union([ z.lazy(() => ProjectRelationFilterSchema),z.lazy(() => ProjectWhereInputSchema) ]).optional(),
  folder: z.union([ z.lazy(() => FolderRelationFilterSchema),z.lazy(() => FolderWhereInputSchema) ]).optional(),
  chunks: z.lazy(() => TextChunkListRelationFilterSchema).optional(),
  documentText: z.lazy(() => DocumentTextListRelationFilterSchema).optional(),
  image: z.lazy(() => ImageListRelationFilterSchema).optional()
}).strict());

export const FileOrderByWithAggregationInputSchema: z.ZodType<Prisma.FileOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  mime_type: z.lazy(() => SortOrderSchema).optional(),
  size_bytes: z.lazy(() => SortOrderSchema).optional(),
  sharepoint_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  folder_id: z.lazy(() => SortOrderSchema).optional(),
  source_file_id: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  _count: z.lazy(() => FileCountOrderByAggregateInputSchema).optional(),
  _avg: z.lazy(() => FileAvgOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => FileMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => FileMinOrderByAggregateInputSchema).optional(),
  _sum: z.lazy(() => FileSumOrderByAggregateInputSchema).optional()
}).strict();

export const FileScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.FileScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => FileScalarWhereWithAggregatesInputSchema),z.lazy(() => FileScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => FileScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => FileScalarWhereWithAggregatesInputSchema),z.lazy(() => FileScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  name: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  mime_type: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  size_bytes: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  sharepoint_id: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  project_id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  folder_id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  source_file_id: z.union([ z.lazy(() => IntNullableWithAggregatesFilterSchema),z.number() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
}).strict();

export const LogEventWhereInputSchema: z.ZodType<Prisma.LogEventWhereInput> = z.object({
  AND: z.union([ z.lazy(() => LogEventWhereInputSchema),z.lazy(() => LogEventWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => LogEventWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => LogEventWhereInputSchema),z.lazy(() => LogEventWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  event_type: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  message: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  data: z.lazy(() => JsonFilterSchema).optional(),
  user_id: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  event_time: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const LogEventOrderByWithRelationInputSchema: z.ZodType<Prisma.LogEventOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  event_type: z.lazy(() => SortOrderSchema).optional(),
  message: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  data: z.lazy(() => SortOrderSchema).optional(),
  user_id: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  event_time: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const LogEventWhereUniqueInputSchema: z.ZodType<Prisma.LogEventWhereUniqueInput> = z.object({
  id: z.string().cuid()
})
.and(z.object({
  id: z.string().cuid().optional(),
  AND: z.union([ z.lazy(() => LogEventWhereInputSchema),z.lazy(() => LogEventWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => LogEventWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => LogEventWhereInputSchema),z.lazy(() => LogEventWhereInputSchema).array() ]).optional(),
  event_type: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  message: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  data: z.lazy(() => JsonFilterSchema).optional(),
  user_id: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  event_time: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict());

export const LogEventOrderByWithAggregationInputSchema: z.ZodType<Prisma.LogEventOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  event_type: z.lazy(() => SortOrderSchema).optional(),
  message: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  data: z.lazy(() => SortOrderSchema).optional(),
  user_id: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  event_time: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => LogEventCountOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => LogEventMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => LogEventMinOrderByAggregateInputSchema).optional()
}).strict();

export const LogEventScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.LogEventScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => LogEventScalarWhereWithAggregatesInputSchema),z.lazy(() => LogEventScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => LogEventScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => LogEventScalarWhereWithAggregatesInputSchema),z.lazy(() => LogEventScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  event_type: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  message: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  data: z.lazy(() => JsonWithAggregatesFilterSchema).optional(),
  user_id: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  event_time: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const AccountWhereInputSchema: z.ZodType<Prisma.AccountWhereInput> = z.object({
  AND: z.union([ z.lazy(() => AccountWhereInputSchema),z.lazy(() => AccountWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => AccountWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AccountWhereInputSchema),z.lazy(() => AccountWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  userId: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  type: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  provider: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  providerAccountId: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  refresh_token: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  access_token: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  expires_at: z.union([ z.lazy(() => IntNullableFilterSchema),z.number() ]).optional().nullable(),
  token_type: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  scope: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  id_token: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  session_state: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  refresh_token_expires_in: z.union([ z.lazy(() => IntNullableFilterSchema),z.number() ]).optional().nullable(),
  user: z.union([ z.lazy(() => UserRelationFilterSchema),z.lazy(() => UserWhereInputSchema) ]).optional(),
}).strict();

export const AccountOrderByWithRelationInputSchema: z.ZodType<Prisma.AccountOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  userId: z.lazy(() => SortOrderSchema).optional(),
  type: z.lazy(() => SortOrderSchema).optional(),
  provider: z.lazy(() => SortOrderSchema).optional(),
  providerAccountId: z.lazy(() => SortOrderSchema).optional(),
  refresh_token: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  access_token: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  expires_at: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  token_type: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  scope: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  id_token: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  session_state: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  refresh_token_expires_in: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  user: z.lazy(() => UserOrderByWithRelationInputSchema).optional()
}).strict();

export const AccountWhereUniqueInputSchema: z.ZodType<Prisma.AccountWhereUniqueInput> = z.union([
  z.object({
    id: z.string().cuid(),
    provider_providerAccountId: z.lazy(() => AccountProviderProviderAccountIdCompoundUniqueInputSchema)
  }),
  z.object({
    id: z.string().cuid(),
  }),
  z.object({
    provider_providerAccountId: z.lazy(() => AccountProviderProviderAccountIdCompoundUniqueInputSchema),
  }),
])
.and(z.object({
  id: z.string().cuid().optional(),
  provider_providerAccountId: z.lazy(() => AccountProviderProviderAccountIdCompoundUniqueInputSchema).optional(),
  AND: z.union([ z.lazy(() => AccountWhereInputSchema),z.lazy(() => AccountWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => AccountWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AccountWhereInputSchema),z.lazy(() => AccountWhereInputSchema).array() ]).optional(),
  userId: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  type: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  provider: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  providerAccountId: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  refresh_token: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  access_token: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  expires_at: z.union([ z.lazy(() => IntNullableFilterSchema),z.number().int() ]).optional().nullable(),
  token_type: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  scope: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  id_token: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  session_state: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  refresh_token_expires_in: z.union([ z.lazy(() => IntNullableFilterSchema),z.number().int() ]).optional().nullable(),
  user: z.union([ z.lazy(() => UserRelationFilterSchema),z.lazy(() => UserWhereInputSchema) ]).optional(),
}).strict());

export const AccountOrderByWithAggregationInputSchema: z.ZodType<Prisma.AccountOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  userId: z.lazy(() => SortOrderSchema).optional(),
  type: z.lazy(() => SortOrderSchema).optional(),
  provider: z.lazy(() => SortOrderSchema).optional(),
  providerAccountId: z.lazy(() => SortOrderSchema).optional(),
  refresh_token: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  access_token: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  expires_at: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  token_type: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  scope: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  id_token: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  session_state: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  refresh_token_expires_in: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  _count: z.lazy(() => AccountCountOrderByAggregateInputSchema).optional(),
  _avg: z.lazy(() => AccountAvgOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => AccountMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => AccountMinOrderByAggregateInputSchema).optional(),
  _sum: z.lazy(() => AccountSumOrderByAggregateInputSchema).optional()
}).strict();

export const AccountScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.AccountScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => AccountScalarWhereWithAggregatesInputSchema),z.lazy(() => AccountScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => AccountScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AccountScalarWhereWithAggregatesInputSchema),z.lazy(() => AccountScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  userId: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  type: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  provider: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  providerAccountId: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  refresh_token: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  access_token: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  expires_at: z.union([ z.lazy(() => IntNullableWithAggregatesFilterSchema),z.number() ]).optional().nullable(),
  token_type: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  scope: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  id_token: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  session_state: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  refresh_token_expires_in: z.union([ z.lazy(() => IntNullableWithAggregatesFilterSchema),z.number() ]).optional().nullable(),
}).strict();

export const SessionWhereInputSchema: z.ZodType<Prisma.SessionWhereInput> = z.object({
  AND: z.union([ z.lazy(() => SessionWhereInputSchema),z.lazy(() => SessionWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => SessionWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => SessionWhereInputSchema),z.lazy(() => SessionWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  sessionToken: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  userId: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  expires: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  user: z.union([ z.lazy(() => UserRelationFilterSchema),z.lazy(() => UserWhereInputSchema) ]).optional(),
}).strict();

export const SessionOrderByWithRelationInputSchema: z.ZodType<Prisma.SessionOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  sessionToken: z.lazy(() => SortOrderSchema).optional(),
  userId: z.lazy(() => SortOrderSchema).optional(),
  expires: z.lazy(() => SortOrderSchema).optional(),
  user: z.lazy(() => UserOrderByWithRelationInputSchema).optional()
}).strict();

export const SessionWhereUniqueInputSchema: z.ZodType<Prisma.SessionWhereUniqueInput> = z.union([
  z.object({
    id: z.string().cuid(),
    sessionToken: z.string()
  }),
  z.object({
    id: z.string().cuid(),
  }),
  z.object({
    sessionToken: z.string(),
  }),
])
.and(z.object({
  id: z.string().cuid().optional(),
  sessionToken: z.string().optional(),
  AND: z.union([ z.lazy(() => SessionWhereInputSchema),z.lazy(() => SessionWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => SessionWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => SessionWhereInputSchema),z.lazy(() => SessionWhereInputSchema).array() ]).optional(),
  userId: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  expires: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  user: z.union([ z.lazy(() => UserRelationFilterSchema),z.lazy(() => UserWhereInputSchema) ]).optional(),
}).strict());

export const SessionOrderByWithAggregationInputSchema: z.ZodType<Prisma.SessionOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  sessionToken: z.lazy(() => SortOrderSchema).optional(),
  userId: z.lazy(() => SortOrderSchema).optional(),
  expires: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => SessionCountOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => SessionMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => SessionMinOrderByAggregateInputSchema).optional()
}).strict();

export const SessionScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.SessionScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => SessionScalarWhereWithAggregatesInputSchema),z.lazy(() => SessionScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => SessionScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => SessionScalarWhereWithAggregatesInputSchema),z.lazy(() => SessionScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  sessionToken: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  userId: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  expires: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const UserWhereInputSchema: z.ZodType<Prisma.UserWhereInput> = z.object({
  AND: z.union([ z.lazy(() => UserWhereInputSchema),z.lazy(() => UserWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => UserWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => UserWhereInputSchema),z.lazy(() => UserWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  name: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  email: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  emailVerified: z.union([ z.lazy(() => DateTimeNullableFilterSchema),z.coerce.date() ]).optional().nullable(),
  image: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  credits: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  phone_number: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  office_address: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  office_city: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  office_state: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  office_zip: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  business_website: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  cim_cover_email: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  accounts: z.lazy(() => AccountListRelationFilterSchema).optional(),
  sessions: z.lazy(() => SessionListRelationFilterSchema).optional(),
  projects: z.lazy(() => ProjectListRelationFilterSchema).optional(),
  checkout_sessions: z.lazy(() => CheckoutSessionListRelationFilterSchema).optional()
}).strict();

export const UserOrderByWithRelationInputSchema: z.ZodType<Prisma.UserOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  email: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  emailVerified: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  image: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  credits: z.lazy(() => SortOrderSchema).optional(),
  phone_number: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  office_address: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  office_city: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  office_state: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  office_zip: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  business_website: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  cim_cover_email: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  accounts: z.lazy(() => AccountOrderByRelationAggregateInputSchema).optional(),
  sessions: z.lazy(() => SessionOrderByRelationAggregateInputSchema).optional(),
  projects: z.lazy(() => ProjectOrderByRelationAggregateInputSchema).optional(),
  checkout_sessions: z.lazy(() => CheckoutSessionOrderByRelationAggregateInputSchema).optional()
}).strict();

export const UserWhereUniqueInputSchema: z.ZodType<Prisma.UserWhereUniqueInput> = z.union([
  z.object({
    id: z.string().cuid(),
    email: z.string()
  }),
  z.object({
    id: z.string().cuid(),
  }),
  z.object({
    email: z.string(),
  }),
])
.and(z.object({
  id: z.string().cuid().optional(),
  email: z.string().optional(),
  AND: z.union([ z.lazy(() => UserWhereInputSchema),z.lazy(() => UserWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => UserWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => UserWhereInputSchema),z.lazy(() => UserWhereInputSchema).array() ]).optional(),
  name: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  emailVerified: z.union([ z.lazy(() => DateTimeNullableFilterSchema),z.coerce.date() ]).optional().nullable(),
  image: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  credits: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  phone_number: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  office_address: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  office_city: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  office_state: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  office_zip: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  business_website: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  cim_cover_email: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  accounts: z.lazy(() => AccountListRelationFilterSchema).optional(),
  sessions: z.lazy(() => SessionListRelationFilterSchema).optional(),
  projects: z.lazy(() => ProjectListRelationFilterSchema).optional(),
  checkout_sessions: z.lazy(() => CheckoutSessionListRelationFilterSchema).optional()
}).strict());

export const UserOrderByWithAggregationInputSchema: z.ZodType<Prisma.UserOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  email: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  emailVerified: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  image: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  credits: z.lazy(() => SortOrderSchema).optional(),
  phone_number: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  office_address: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  office_city: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  office_state: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  office_zip: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  business_website: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  cim_cover_email: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  _count: z.lazy(() => UserCountOrderByAggregateInputSchema).optional(),
  _avg: z.lazy(() => UserAvgOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => UserMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => UserMinOrderByAggregateInputSchema).optional(),
  _sum: z.lazy(() => UserSumOrderByAggregateInputSchema).optional()
}).strict();

export const UserScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.UserScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => UserScalarWhereWithAggregatesInputSchema),z.lazy(() => UserScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => UserScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => UserScalarWhereWithAggregatesInputSchema),z.lazy(() => UserScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  name: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  email: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  emailVerified: z.union([ z.lazy(() => DateTimeNullableWithAggregatesFilterSchema),z.coerce.date() ]).optional().nullable(),
  image: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  credits: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  phone_number: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  office_address: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  office_city: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  office_state: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  office_zip: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  business_website: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  cim_cover_email: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
}).strict();

export const VerificationTokenWhereInputSchema: z.ZodType<Prisma.VerificationTokenWhereInput> = z.object({
  AND: z.union([ z.lazy(() => VerificationTokenWhereInputSchema),z.lazy(() => VerificationTokenWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => VerificationTokenWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => VerificationTokenWhereInputSchema),z.lazy(() => VerificationTokenWhereInputSchema).array() ]).optional(),
  identifier: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  token: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  expires: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const VerificationTokenOrderByWithRelationInputSchema: z.ZodType<Prisma.VerificationTokenOrderByWithRelationInput> = z.object({
  identifier: z.lazy(() => SortOrderSchema).optional(),
  token: z.lazy(() => SortOrderSchema).optional(),
  expires: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const VerificationTokenWhereUniqueInputSchema: z.ZodType<Prisma.VerificationTokenWhereUniqueInput> = z.union([
  z.object({
    token: z.string(),
    identifier_token: z.lazy(() => VerificationTokenIdentifierTokenCompoundUniqueInputSchema)
  }),
  z.object({
    token: z.string(),
  }),
  z.object({
    identifier_token: z.lazy(() => VerificationTokenIdentifierTokenCompoundUniqueInputSchema),
  }),
])
.and(z.object({
  token: z.string().optional(),
  identifier_token: z.lazy(() => VerificationTokenIdentifierTokenCompoundUniqueInputSchema).optional(),
  AND: z.union([ z.lazy(() => VerificationTokenWhereInputSchema),z.lazy(() => VerificationTokenWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => VerificationTokenWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => VerificationTokenWhereInputSchema),z.lazy(() => VerificationTokenWhereInputSchema).array() ]).optional(),
  identifier: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  expires: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict());

export const VerificationTokenOrderByWithAggregationInputSchema: z.ZodType<Prisma.VerificationTokenOrderByWithAggregationInput> = z.object({
  identifier: z.lazy(() => SortOrderSchema).optional(),
  token: z.lazy(() => SortOrderSchema).optional(),
  expires: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => VerificationTokenCountOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => VerificationTokenMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => VerificationTokenMinOrderByAggregateInputSchema).optional()
}).strict();

export const VerificationTokenScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.VerificationTokenScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => VerificationTokenScalarWhereWithAggregatesInputSchema),z.lazy(() => VerificationTokenScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => VerificationTokenScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => VerificationTokenScalarWhereWithAggregatesInputSchema),z.lazy(() => VerificationTokenScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  identifier: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  token: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  expires: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const CheckoutSessionWhereInputSchema: z.ZodType<Prisma.CheckoutSessionWhereInput> = z.object({
  AND: z.union([ z.lazy(() => CheckoutSessionWhereInputSchema),z.lazy(() => CheckoutSessionWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => CheckoutSessionWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => CheckoutSessionWhereInputSchema),z.lazy(() => CheckoutSessionWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  stripe_session_id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  user_id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  credited: z.union([ z.lazy(() => BoolFilterSchema),z.boolean() ]).optional(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  user: z.union([ z.lazy(() => UserRelationFilterSchema),z.lazy(() => UserWhereInputSchema) ]).optional(),
}).strict();

export const CheckoutSessionOrderByWithRelationInputSchema: z.ZodType<Prisma.CheckoutSessionOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  stripe_session_id: z.lazy(() => SortOrderSchema).optional(),
  user_id: z.lazy(() => SortOrderSchema).optional(),
  credited: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  user: z.lazy(() => UserOrderByWithRelationInputSchema).optional()
}).strict();

export const CheckoutSessionWhereUniqueInputSchema: z.ZodType<Prisma.CheckoutSessionWhereUniqueInput> = z.union([
  z.object({
    id: z.string().cuid(),
    stripe_session_id: z.string()
  }),
  z.object({
    id: z.string().cuid(),
  }),
  z.object({
    stripe_session_id: z.string(),
  }),
])
.and(z.object({
  id: z.string().cuid().optional(),
  stripe_session_id: z.string().optional(),
  AND: z.union([ z.lazy(() => CheckoutSessionWhereInputSchema),z.lazy(() => CheckoutSessionWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => CheckoutSessionWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => CheckoutSessionWhereInputSchema),z.lazy(() => CheckoutSessionWhereInputSchema).array() ]).optional(),
  user_id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  credited: z.union([ z.lazy(() => BoolFilterSchema),z.boolean() ]).optional(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  user: z.union([ z.lazy(() => UserRelationFilterSchema),z.lazy(() => UserWhereInputSchema) ]).optional(),
}).strict());

export const CheckoutSessionOrderByWithAggregationInputSchema: z.ZodType<Prisma.CheckoutSessionOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  stripe_session_id: z.lazy(() => SortOrderSchema).optional(),
  user_id: z.lazy(() => SortOrderSchema).optional(),
  credited: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => CheckoutSessionCountOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => CheckoutSessionMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => CheckoutSessionMinOrderByAggregateInputSchema).optional()
}).strict();

export const CheckoutSessionScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.CheckoutSessionScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => CheckoutSessionScalarWhereWithAggregatesInputSchema),z.lazy(() => CheckoutSessionScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => CheckoutSessionScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => CheckoutSessionScalarWhereWithAggregatesInputSchema),z.lazy(() => CheckoutSessionScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  stripe_session_id: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  user_id: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  credited: z.union([ z.lazy(() => BoolWithAggregatesFilterSchema),z.boolean() ]).optional(),
  created_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const DocumentTextWhereInputSchema: z.ZodType<Prisma.DocumentTextWhereInput> = z.object({
  AND: z.union([ z.lazy(() => DocumentTextWhereInputSchema),z.lazy(() => DocumentTextWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => DocumentTextWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => DocumentTextWhereInputSchema),z.lazy(() => DocumentTextWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  type: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  page_number: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  file_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  text: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  data: z.lazy(() => JsonFilterSchema).optional(),
  table_start_page_number: z.union([ z.lazy(() => IntNullableFilterSchema),z.number() ]).optional().nullable(),
  document_type: z.union([ z.lazy(() => EnumDocumentTypeNullableFilterSchema),z.lazy(() => DocumentTypeSchema) ]).optional().nullable(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidNullableFilterSchema),z.string() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  file: z.union([ z.lazy(() => FileRelationFilterSchema),z.lazy(() => FileWhereInputSchema) ]).optional(),
  project: z.union([ z.lazy(() => ProjectRelationFilterSchema),z.lazy(() => ProjectWhereInputSchema) ]).optional(),
  chunks: z.lazy(() => TextChunkListRelationFilterSchema).optional()
}).strict();

export const DocumentTextOrderByWithRelationInputSchema: z.ZodType<Prisma.DocumentTextOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  type: z.lazy(() => SortOrderSchema).optional(),
  page_number: z.lazy(() => SortOrderSchema).optional(),
  file_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  text: z.lazy(() => SortOrderSchema).optional(),
  data: z.lazy(() => SortOrderSchema).optional(),
  table_start_page_number: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  document_type: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  file: z.lazy(() => FileOrderByWithRelationInputSchema).optional(),
  project: z.lazy(() => ProjectOrderByWithRelationInputSchema).optional(),
  chunks: z.lazy(() => TextChunkOrderByRelationAggregateInputSchema).optional()
}).strict();

export const DocumentTextWhereUniqueInputSchema: z.ZodType<Prisma.DocumentTextWhereUniqueInput> = z.object({
  id: z.number().int()
})
.and(z.object({
  id: z.number().int().optional(),
  AND: z.union([ z.lazy(() => DocumentTextWhereInputSchema),z.lazy(() => DocumentTextWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => DocumentTextWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => DocumentTextWhereInputSchema),z.lazy(() => DocumentTextWhereInputSchema).array() ]).optional(),
  type: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  page_number: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  file_id: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  text: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  data: z.lazy(() => JsonFilterSchema).optional(),
  table_start_page_number: z.union([ z.lazy(() => IntNullableFilterSchema),z.number().int() ]).optional().nullable(),
  document_type: z.union([ z.lazy(() => EnumDocumentTypeNullableFilterSchema),z.lazy(() => DocumentTypeSchema) ]).optional().nullable(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidNullableFilterSchema),z.string() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  file: z.union([ z.lazy(() => FileRelationFilterSchema),z.lazy(() => FileWhereInputSchema) ]).optional(),
  project: z.union([ z.lazy(() => ProjectRelationFilterSchema),z.lazy(() => ProjectWhereInputSchema) ]).optional(),
  chunks: z.lazy(() => TextChunkListRelationFilterSchema).optional()
}).strict());

export const DocumentTextOrderByWithAggregationInputSchema: z.ZodType<Prisma.DocumentTextOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  type: z.lazy(() => SortOrderSchema).optional(),
  page_number: z.lazy(() => SortOrderSchema).optional(),
  file_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  text: z.lazy(() => SortOrderSchema).optional(),
  data: z.lazy(() => SortOrderSchema).optional(),
  table_start_page_number: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  document_type: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => DocumentTextCountOrderByAggregateInputSchema).optional(),
  _avg: z.lazy(() => DocumentTextAvgOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => DocumentTextMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => DocumentTextMinOrderByAggregateInputSchema).optional(),
  _sum: z.lazy(() => DocumentTextSumOrderByAggregateInputSchema).optional()
}).strict();

export const DocumentTextScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.DocumentTextScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => DocumentTextScalarWhereWithAggregatesInputSchema),z.lazy(() => DocumentTextScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => DocumentTextScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => DocumentTextScalarWhereWithAggregatesInputSchema),z.lazy(() => DocumentTextScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  type: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  page_number: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  file_id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  project_id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  text: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  data: z.lazy(() => JsonWithAggregatesFilterSchema).optional(),
  table_start_page_number: z.union([ z.lazy(() => IntNullableWithAggregatesFilterSchema),z.number() ]).optional().nullable(),
  document_type: z.union([ z.lazy(() => EnumDocumentTypeNullableWithAggregatesFilterSchema),z.lazy(() => DocumentTypeSchema) ]).optional().nullable(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const MetaDataWhereInputSchema: z.ZodType<Prisma.MetaDataWhereInput> = z.object({
  AND: z.union([ z.lazy(() => MetaDataWhereInputSchema),z.lazy(() => MetaDataWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => MetaDataWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => MetaDataWhereInputSchema),z.lazy(() => MetaDataWhereInputSchema).array() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  key: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  value: z.lazy(() => JsonFilterSchema).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidNullableFilterSchema),z.string() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  project: z.union([ z.lazy(() => ProjectRelationFilterSchema),z.lazy(() => ProjectWhereInputSchema) ]).optional(),
}).strict();

export const MetaDataOrderByWithRelationInputSchema: z.ZodType<Prisma.MetaDataOrderByWithRelationInput> = z.object({
  project_id: z.lazy(() => SortOrderSchema).optional(),
  key: z.lazy(() => SortOrderSchema).optional(),
  value: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  project: z.lazy(() => ProjectOrderByWithRelationInputSchema).optional()
}).strict();

export const MetaDataWhereUniqueInputSchema: z.ZodType<Prisma.MetaDataWhereUniqueInput> = z.object({
  project_id_key: z.lazy(() => MetaDataProject_idKeyCompoundUniqueInputSchema)
})
.and(z.object({
  project_id_key: z.lazy(() => MetaDataProject_idKeyCompoundUniqueInputSchema).optional(),
  AND: z.union([ z.lazy(() => MetaDataWhereInputSchema),z.lazy(() => MetaDataWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => MetaDataWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => MetaDataWhereInputSchema),z.lazy(() => MetaDataWhereInputSchema).array() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  key: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  value: z.lazy(() => JsonFilterSchema).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidNullableFilterSchema),z.string() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  project: z.union([ z.lazy(() => ProjectRelationFilterSchema),z.lazy(() => ProjectWhereInputSchema) ]).optional(),
}).strict());

export const MetaDataOrderByWithAggregationInputSchema: z.ZodType<Prisma.MetaDataOrderByWithAggregationInput> = z.object({
  project_id: z.lazy(() => SortOrderSchema).optional(),
  key: z.lazy(() => SortOrderSchema).optional(),
  value: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => MetaDataCountOrderByAggregateInputSchema).optional(),
  _avg: z.lazy(() => MetaDataAvgOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => MetaDataMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => MetaDataMinOrderByAggregateInputSchema).optional(),
  _sum: z.lazy(() => MetaDataSumOrderByAggregateInputSchema).optional()
}).strict();

export const MetaDataScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.MetaDataScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => MetaDataScalarWhereWithAggregatesInputSchema),z.lazy(() => MetaDataScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => MetaDataScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => MetaDataScalarWhereWithAggregatesInputSchema),z.lazy(() => MetaDataScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  project_id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  key: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  value: z.lazy(() => JsonWithAggregatesFilterSchema).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const UserSettingWhereInputSchema: z.ZodType<Prisma.UserSettingWhereInput> = z.object({
  AND: z.union([ z.lazy(() => UserSettingWhereInputSchema),z.lazy(() => UserSettingWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => UserSettingWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => UserSettingWhereInputSchema),z.lazy(() => UserSettingWhereInputSchema).array() ]).optional(),
  user_id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  key: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  value: z.lazy(() => JsonFilterSchema).optional(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const UserSettingOrderByWithRelationInputSchema: z.ZodType<Prisma.UserSettingOrderByWithRelationInput> = z.object({
  user_id: z.lazy(() => SortOrderSchema).optional(),
  key: z.lazy(() => SortOrderSchema).optional(),
  value: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const UserSettingWhereUniqueInputSchema: z.ZodType<Prisma.UserSettingWhereUniqueInput> = z.object({
  user_id_key: z.lazy(() => UserSettingUser_idKeyCompoundUniqueInputSchema)
})
.and(z.object({
  user_id_key: z.lazy(() => UserSettingUser_idKeyCompoundUniqueInputSchema).optional(),
  AND: z.union([ z.lazy(() => UserSettingWhereInputSchema),z.lazy(() => UserSettingWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => UserSettingWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => UserSettingWhereInputSchema),z.lazy(() => UserSettingWhereInputSchema).array() ]).optional(),
  user_id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  key: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  value: z.lazy(() => JsonFilterSchema).optional(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict());

export const UserSettingOrderByWithAggregationInputSchema: z.ZodType<Prisma.UserSettingOrderByWithAggregationInput> = z.object({
  user_id: z.lazy(() => SortOrderSchema).optional(),
  key: z.lazy(() => SortOrderSchema).optional(),
  value: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => UserSettingCountOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => UserSettingMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => UserSettingMinOrderByAggregateInputSchema).optional()
}).strict();

export const UserSettingScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.UserSettingScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => UserSettingScalarWhereWithAggregatesInputSchema),z.lazy(() => UserSettingScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => UserSettingScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => UserSettingScalarWhereWithAggregatesInputSchema),z.lazy(() => UserSettingScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  user_id: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  key: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  value: z.lazy(() => JsonWithAggregatesFilterSchema).optional(),
  created_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const GenDocSectionWhereInputSchema: z.ZodType<Prisma.GenDocSectionWhereInput> = z.object({
  AND: z.union([ z.lazy(() => GenDocSectionWhereInputSchema),z.lazy(() => GenDocSectionWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => GenDocSectionWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => GenDocSectionWhereInputSchema),z.lazy(() => GenDocSectionWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  sort_order: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  title: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  narrative: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  sources: z.lazy(() => JsonNullableListFilterSchema).optional(),
  charts: z.lazy(() => JsonNullableListFilterSchema).optional(),
  markdown_content: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  structured_content: z.lazy(() => JsonNullableFilterSchema).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidNullableFilterSchema),z.string() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  project: z.union([ z.lazy(() => ProjectRelationFilterSchema),z.lazy(() => ProjectWhereInputSchema) ]).optional(),
}).strict();

export const GenDocSectionOrderByWithRelationInputSchema: z.ZodType<Prisma.GenDocSectionOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  sort_order: z.lazy(() => SortOrderSchema).optional(),
  title: z.lazy(() => SortOrderSchema).optional(),
  narrative: z.lazy(() => SortOrderSchema).optional(),
  sources: z.lazy(() => SortOrderSchema).optional(),
  charts: z.lazy(() => SortOrderSchema).optional(),
  markdown_content: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  structured_content: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  project: z.lazy(() => ProjectOrderByWithRelationInputSchema).optional()
}).strict();

export const GenDocSectionWhereUniqueInputSchema: z.ZodType<Prisma.GenDocSectionWhereUniqueInput> = z.object({
  id: z.number().int()
})
.and(z.object({
  id: z.number().int().optional(),
  AND: z.union([ z.lazy(() => GenDocSectionWhereInputSchema),z.lazy(() => GenDocSectionWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => GenDocSectionWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => GenDocSectionWhereInputSchema),z.lazy(() => GenDocSectionWhereInputSchema).array() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  sort_order: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  title: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  narrative: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  sources: z.lazy(() => JsonNullableListFilterSchema).optional(),
  charts: z.lazy(() => JsonNullableListFilterSchema).optional(),
  markdown_content: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  structured_content: z.lazy(() => JsonNullableFilterSchema).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidNullableFilterSchema),z.string() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  project: z.union([ z.lazy(() => ProjectRelationFilterSchema),z.lazy(() => ProjectWhereInputSchema) ]).optional(),
}).strict());

export const GenDocSectionOrderByWithAggregationInputSchema: z.ZodType<Prisma.GenDocSectionOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  sort_order: z.lazy(() => SortOrderSchema).optional(),
  title: z.lazy(() => SortOrderSchema).optional(),
  narrative: z.lazy(() => SortOrderSchema).optional(),
  sources: z.lazy(() => SortOrderSchema).optional(),
  charts: z.lazy(() => SortOrderSchema).optional(),
  markdown_content: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  structured_content: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => GenDocSectionCountOrderByAggregateInputSchema).optional(),
  _avg: z.lazy(() => GenDocSectionAvgOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => GenDocSectionMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => GenDocSectionMinOrderByAggregateInputSchema).optional(),
  _sum: z.lazy(() => GenDocSectionSumOrderByAggregateInputSchema).optional()
}).strict();

export const GenDocSectionScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.GenDocSectionScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => GenDocSectionScalarWhereWithAggregatesInputSchema),z.lazy(() => GenDocSectionScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => GenDocSectionScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => GenDocSectionScalarWhereWithAggregatesInputSchema),z.lazy(() => GenDocSectionScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  project_id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  sort_order: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  title: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  narrative: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  sources: z.lazy(() => JsonNullableListFilterSchema).optional(),
  charts: z.lazy(() => JsonNullableListFilterSchema).optional(),
  markdown_content: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  structured_content: z.lazy(() => JsonNullableWithAggregatesFilterSchema).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const AICallWhereInputSchema: z.ZodType<Prisma.AICallWhereInput> = z.object({
  AND: z.union([ z.lazy(() => AICallWhereInputSchema),z.lazy(() => AICallWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => AICallWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AICallWhereInputSchema),z.lazy(() => AICallWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  version: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  purpose: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  prompt: z.lazy(() => JsonFilterSchema).optional(),
  response: z.lazy(() => JsonFilterSchema).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  user_id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  duration_ms: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const AICallOrderByWithRelationInputSchema: z.ZodType<Prisma.AICallOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.lazy(() => SortOrderSchema).optional(),
  version: z.lazy(() => SortOrderSchema).optional(),
  purpose: z.lazy(() => SortOrderSchema).optional(),
  prompt: z.lazy(() => SortOrderSchema).optional(),
  response: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  user_id: z.lazy(() => SortOrderSchema).optional(),
  duration_ms: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AICallWhereUniqueInputSchema: z.ZodType<Prisma.AICallWhereUniqueInput> = z.object({
  id: z.number().int()
})
.and(z.object({
  id: z.number().int().optional(),
  AND: z.union([ z.lazy(() => AICallWhereInputSchema),z.lazy(() => AICallWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => AICallWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AICallWhereInputSchema),z.lazy(() => AICallWhereInputSchema).array() ]).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidFilterSchema),z.string() ]).optional(),
  version: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  purpose: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  prompt: z.lazy(() => JsonFilterSchema).optional(),
  response: z.lazy(() => JsonFilterSchema).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  user_id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  duration_ms: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict());

export const AICallOrderByWithAggregationInputSchema: z.ZodType<Prisma.AICallOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.lazy(() => SortOrderSchema).optional(),
  version: z.lazy(() => SortOrderSchema).optional(),
  purpose: z.lazy(() => SortOrderSchema).optional(),
  prompt: z.lazy(() => SortOrderSchema).optional(),
  response: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  user_id: z.lazy(() => SortOrderSchema).optional(),
  duration_ms: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => AICallCountOrderByAggregateInputSchema).optional(),
  _avg: z.lazy(() => AICallAvgOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => AICallMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => AICallMinOrderByAggregateInputSchema).optional(),
  _sum: z.lazy(() => AICallSumOrderByAggregateInputSchema).optional()
}).strict();

export const AICallScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.AICallScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => AICallScalarWhereWithAggregatesInputSchema),z.lazy(() => AICallScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => AICallScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AICallScalarWhereWithAggregatesInputSchema),z.lazy(() => AICallScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidWithAggregatesFilterSchema),z.string() ]).optional(),
  version: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  purpose: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  prompt: z.lazy(() => JsonWithAggregatesFilterSchema).optional(),
  response: z.lazy(() => JsonWithAggregatesFilterSchema).optional(),
  project_id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  user_id: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  duration_ms: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  created_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const AnswerWhereInputSchema: z.ZodType<Prisma.AnswerWhereInput> = z.object({
  AND: z.union([ z.lazy(() => AnswerWhereInputSchema),z.lazy(() => AnswerWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => AnswerWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AnswerWhereInputSchema),z.lazy(() => AnswerWhereInputSchema).array() ]).optional(),
  answer_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  question_key: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  section: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  rephrased_question: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  answer_type: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  distance_to_original_question: z.union([ z.lazy(() => FloatFilterSchema),z.number() ]).optional(),
  value: z.lazy(() => JsonFilterSchema).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidNullableFilterSchema),z.string() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  project: z.union([ z.lazy(() => ProjectRelationFilterSchema),z.lazy(() => ProjectWhereInputSchema) ]).optional(),
}).strict();

export const AnswerOrderByWithRelationInputSchema: z.ZodType<Prisma.AnswerOrderByWithRelationInput> = z.object({
  answer_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  question_key: z.lazy(() => SortOrderSchema).optional(),
  section: z.lazy(() => SortOrderSchema).optional(),
  rephrased_question: z.lazy(() => SortOrderSchema).optional(),
  answer_type: z.lazy(() => SortOrderSchema).optional(),
  distance_to_original_question: z.lazy(() => SortOrderSchema).optional(),
  value: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  project: z.lazy(() => ProjectOrderByWithRelationInputSchema).optional()
}).strict();

export const AnswerWhereUniqueInputSchema: z.ZodType<Prisma.AnswerWhereUniqueInput> = z.object({
  answer_id: z.number().int()
})
.and(z.object({
  answer_id: z.number().int().optional(),
  AND: z.union([ z.lazy(() => AnswerWhereInputSchema),z.lazy(() => AnswerWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => AnswerWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AnswerWhereInputSchema),z.lazy(() => AnswerWhereInputSchema).array() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  question_key: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  section: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  rephrased_question: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  answer_type: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  distance_to_original_question: z.union([ z.lazy(() => FloatFilterSchema),z.number() ]).optional(),
  value: z.lazy(() => JsonFilterSchema).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidNullableFilterSchema),z.string() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  project: z.union([ z.lazy(() => ProjectRelationFilterSchema),z.lazy(() => ProjectWhereInputSchema) ]).optional(),
}).strict());

export const AnswerOrderByWithAggregationInputSchema: z.ZodType<Prisma.AnswerOrderByWithAggregationInput> = z.object({
  answer_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  question_key: z.lazy(() => SortOrderSchema).optional(),
  section: z.lazy(() => SortOrderSchema).optional(),
  rephrased_question: z.lazy(() => SortOrderSchema).optional(),
  answer_type: z.lazy(() => SortOrderSchema).optional(),
  distance_to_original_question: z.lazy(() => SortOrderSchema).optional(),
  value: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => AnswerCountOrderByAggregateInputSchema).optional(),
  _avg: z.lazy(() => AnswerAvgOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => AnswerMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => AnswerMinOrderByAggregateInputSchema).optional(),
  _sum: z.lazy(() => AnswerSumOrderByAggregateInputSchema).optional()
}).strict();

export const AnswerScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.AnswerScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => AnswerScalarWhereWithAggregatesInputSchema),z.lazy(() => AnswerScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => AnswerScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AnswerScalarWhereWithAggregatesInputSchema),z.lazy(() => AnswerScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  answer_id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  project_id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  question_key: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  section: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  rephrased_question: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  answer_type: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  distance_to_original_question: z.union([ z.lazy(() => FloatWithAggregatesFilterSchema),z.number() ]).optional(),
  value: z.lazy(() => JsonWithAggregatesFilterSchema).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const ImageWhereInputSchema: z.ZodType<Prisma.ImageWhereInput> = z.object({
  AND: z.union([ z.lazy(() => ImageWhereInputSchema),z.lazy(() => ImageWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => ImageWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => ImageWhereInputSchema),z.lazy(() => ImageWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  file_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  width: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  height: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  is_photo: z.union([ z.lazy(() => BoolNullableFilterSchema),z.boolean() ]).optional().nullable(),
  image_category: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  upload_source: z.union([ z.lazy(() => EnumImageUploadSourceFilterSchema),z.lazy(() => ImageUploadSourceSchema) ]).optional(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  file: z.union([ z.lazy(() => FileRelationFilterSchema),z.lazy(() => FileWhereInputSchema) ]).optional(),
  logo_for_project: z.union([ z.lazy(() => ProjectNullableRelationFilterSchema),z.lazy(() => ProjectWhereInputSchema) ]).optional().nullable(),
}).strict();

export const ImageOrderByWithRelationInputSchema: z.ZodType<Prisma.ImageOrderByWithRelationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  file_id: z.lazy(() => SortOrderSchema).optional(),
  width: z.lazy(() => SortOrderSchema).optional(),
  height: z.lazy(() => SortOrderSchema).optional(),
  is_photo: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  image_category: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  upload_source: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  file: z.lazy(() => FileOrderByWithRelationInputSchema).optional(),
  logo_for_project: z.lazy(() => ProjectOrderByWithRelationInputSchema).optional()
}).strict();

export const ImageWhereUniqueInputSchema: z.ZodType<Prisma.ImageWhereUniqueInput> = z.object({
  id: z.string().cuid()
})
.and(z.object({
  id: z.string().cuid().optional(),
  AND: z.union([ z.lazy(() => ImageWhereInputSchema),z.lazy(() => ImageWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => ImageWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => ImageWhereInputSchema),z.lazy(() => ImageWhereInputSchema).array() ]).optional(),
  file_id: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  width: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  height: z.union([ z.lazy(() => IntFilterSchema),z.number().int() ]).optional(),
  is_photo: z.union([ z.lazy(() => BoolNullableFilterSchema),z.boolean() ]).optional().nullable(),
  image_category: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  upload_source: z.union([ z.lazy(() => EnumImageUploadSourceFilterSchema),z.lazy(() => ImageUploadSourceSchema) ]).optional(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  file: z.union([ z.lazy(() => FileRelationFilterSchema),z.lazy(() => FileWhereInputSchema) ]).optional(),
  logo_for_project: z.union([ z.lazy(() => ProjectNullableRelationFilterSchema),z.lazy(() => ProjectWhereInputSchema) ]).optional().nullable(),
}).strict());

export const ImageOrderByWithAggregationInputSchema: z.ZodType<Prisma.ImageOrderByWithAggregationInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  file_id: z.lazy(() => SortOrderSchema).optional(),
  width: z.lazy(() => SortOrderSchema).optional(),
  height: z.lazy(() => SortOrderSchema).optional(),
  is_photo: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  image_category: z.union([ z.lazy(() => SortOrderSchema),z.lazy(() => SortOrderInputSchema) ]).optional(),
  upload_source: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  _count: z.lazy(() => ImageCountOrderByAggregateInputSchema).optional(),
  _avg: z.lazy(() => ImageAvgOrderByAggregateInputSchema).optional(),
  _max: z.lazy(() => ImageMaxOrderByAggregateInputSchema).optional(),
  _min: z.lazy(() => ImageMinOrderByAggregateInputSchema).optional(),
  _sum: z.lazy(() => ImageSumOrderByAggregateInputSchema).optional()
}).strict();

export const ImageScalarWhereWithAggregatesInputSchema: z.ZodType<Prisma.ImageScalarWhereWithAggregatesInput> = z.object({
  AND: z.union([ z.lazy(() => ImageScalarWhereWithAggregatesInputSchema),z.lazy(() => ImageScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  OR: z.lazy(() => ImageScalarWhereWithAggregatesInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => ImageScalarWhereWithAggregatesInputSchema),z.lazy(() => ImageScalarWhereWithAggregatesInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringWithAggregatesFilterSchema),z.string() ]).optional(),
  file_id: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  width: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  height: z.union([ z.lazy(() => IntWithAggregatesFilterSchema),z.number() ]).optional(),
  is_photo: z.union([ z.lazy(() => BoolNullableWithAggregatesFilterSchema),z.boolean() ]).optional().nullable(),
  image_category: z.union([ z.lazy(() => StringNullableWithAggregatesFilterSchema),z.string() ]).optional().nullable(),
  upload_source: z.union([ z.lazy(() => EnumImageUploadSourceWithAggregatesFilterSchema),z.lazy(() => ImageUploadSourceSchema) ]).optional(),
  created_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeWithAggregatesFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const TextChunkUpdateInputSchema: z.ZodType<Prisma.TextChunkUpdateInput> = z.object({
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.lazy(() => TextChunkTypeSchema),z.lazy(() => EnumTextChunkTypeFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  document_text: z.lazy(() => DocumentTextUpdateOneWithoutChunksNestedInputSchema).optional(),
  file: z.lazy(() => FileUpdateOneRequiredWithoutChunksNestedInputSchema).optional(),
  project: z.lazy(() => ProjectUpdateOneRequiredWithoutText_chunkNestedInputSchema).optional()
}).strict();

export const TextChunkUncheckedUpdateInputSchema: z.ZodType<Prisma.TextChunkUncheckedUpdateInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.lazy(() => TextChunkTypeSchema),z.lazy(() => EnumTextChunkTypeFieldUpdateOperationsInputSchema) ]).optional(),
  document_text_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  file_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const TextChunkUpdateManyMutationInputSchema: z.ZodType<Prisma.TextChunkUpdateManyMutationInput> = z.object({
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.lazy(() => TextChunkTypeSchema),z.lazy(() => EnumTextChunkTypeFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const TextChunkUncheckedUpdateManyInputSchema: z.ZodType<Prisma.TextChunkUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.lazy(() => TextChunkTypeSchema),z.lazy(() => EnumTextChunkTypeFieldUpdateOperationsInputSchema) ]).optional(),
  document_text_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  file_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const ProjectCreateInputSchema: z.ZodType<Prisma.ProjectCreateInput> = z.object({
  name: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  user: z.lazy(() => UserCreateNestedOneWithoutProjectsInputSchema),
  seller_logo: z.lazy(() => ImageCreateNestedOneWithoutLogo_for_projectInputSchema).optional(),
  text_chunk: z.lazy(() => TextChunkCreateNestedManyWithoutProjectInputSchema).optional(),
  folder: z.lazy(() => FolderCreateNestedManyWithoutProjectInputSchema).optional(),
  file: z.lazy(() => FileCreateNestedManyWithoutProjectInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextCreateNestedManyWithoutProjectInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionCreateNestedManyWithoutProjectInputSchema).optional(),
  metaData: z.lazy(() => MetaDataCreateNestedManyWithoutProjectInputSchema).optional(),
  answers: z.lazy(() => AnswerCreateNestedManyWithoutProjectInputSchema).optional()
}).strict();

export const ProjectUncheckedCreateInputSchema: z.ZodType<Prisma.ProjectUncheckedCreateInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  user_id: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  seller_logo_id: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  text_chunk: z.lazy(() => TextChunkUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  folder: z.lazy(() => FolderUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  file: z.lazy(() => FileUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  answers: z.lazy(() => AnswerUncheckedCreateNestedManyWithoutProjectInputSchema).optional()
}).strict();

export const ProjectUpdateInputSchema: z.ZodType<Prisma.ProjectUpdateInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  user: z.lazy(() => UserUpdateOneRequiredWithoutProjectsNestedInputSchema).optional(),
  seller_logo: z.lazy(() => ImageUpdateOneWithoutLogo_for_projectNestedInputSchema).optional(),
  text_chunk: z.lazy(() => TextChunkUpdateManyWithoutProjectNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUpdateManyWithoutProjectNestedInputSchema).optional(),
  file: z.lazy(() => FileUpdateManyWithoutProjectNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUpdateManyWithoutProjectNestedInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUpdateManyWithoutProjectNestedInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUpdateManyWithoutProjectNestedInputSchema).optional(),
  answers: z.lazy(() => AnswerUpdateManyWithoutProjectNestedInputSchema).optional()
}).strict();

export const ProjectUncheckedUpdateInputSchema: z.ZodType<Prisma.ProjectUncheckedUpdateInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  user_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  seller_logo_id: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  text_chunk: z.lazy(() => TextChunkUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  file: z.lazy(() => FileUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  answers: z.lazy(() => AnswerUncheckedUpdateManyWithoutProjectNestedInputSchema).optional()
}).strict();

export const ProjectCreateManyInputSchema: z.ZodType<Prisma.ProjectCreateManyInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  user_id: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  seller_logo_id: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const ProjectUpdateManyMutationInputSchema: z.ZodType<Prisma.ProjectUpdateManyMutationInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const ProjectUncheckedUpdateManyInputSchema: z.ZodType<Prisma.ProjectUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  user_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  seller_logo_id: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const FolderCreateInputSchema: z.ZodType<Prisma.FolderCreateInput> = z.object({
  name: z.string(),
  sharepoint_id: z.string(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  project: z.lazy(() => ProjectCreateNestedOneWithoutFolderInputSchema),
  files: z.lazy(() => FileCreateNestedManyWithoutFolderInputSchema).optional(),
  folders: z.lazy(() => FolderCreateNestedManyWithoutParentInputSchema).optional(),
  parent: z.lazy(() => FolderCreateNestedOneWithoutFoldersInputSchema).optional()
}).strict();

export const FolderUncheckedCreateInputSchema: z.ZodType<Prisma.FolderUncheckedCreateInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  parent_id: z.number().int().optional().nullable(),
  sharepoint_id: z.string(),
  project_id: z.number().int(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  files: z.lazy(() => FileUncheckedCreateNestedManyWithoutFolderInputSchema).optional(),
  folders: z.lazy(() => FolderUncheckedCreateNestedManyWithoutParentInputSchema).optional()
}).strict();

export const FolderUpdateInputSchema: z.ZodType<Prisma.FolderUpdateInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  project: z.lazy(() => ProjectUpdateOneRequiredWithoutFolderNestedInputSchema).optional(),
  files: z.lazy(() => FileUpdateManyWithoutFolderNestedInputSchema).optional(),
  folders: z.lazy(() => FolderUpdateManyWithoutParentNestedInputSchema).optional(),
  parent: z.lazy(() => FolderUpdateOneWithoutFoldersNestedInputSchema).optional()
}).strict();

export const FolderUncheckedUpdateInputSchema: z.ZodType<Prisma.FolderUncheckedUpdateInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  parent_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  files: z.lazy(() => FileUncheckedUpdateManyWithoutFolderNestedInputSchema).optional(),
  folders: z.lazy(() => FolderUncheckedUpdateManyWithoutParentNestedInputSchema).optional()
}).strict();

export const FolderCreateManyInputSchema: z.ZodType<Prisma.FolderCreateManyInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  parent_id: z.number().int().optional().nullable(),
  sharepoint_id: z.string(),
  project_id: z.number().int(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const FolderUpdateManyMutationInputSchema: z.ZodType<Prisma.FolderUpdateManyMutationInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const FolderUncheckedUpdateManyInputSchema: z.ZodType<Prisma.FolderUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  parent_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const FileCreateInputSchema: z.ZodType<Prisma.FileCreateInput> = z.object({
  name: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int(),
  sharepoint_id: z.string(),
  source_file_id: z.number().int().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  project: z.lazy(() => ProjectCreateNestedOneWithoutFileInputSchema),
  folder: z.lazy(() => FolderCreateNestedOneWithoutFilesInputSchema),
  chunks: z.lazy(() => TextChunkCreateNestedManyWithoutFileInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextCreateNestedManyWithoutFileInputSchema).optional(),
  image: z.lazy(() => ImageCreateNestedManyWithoutFileInputSchema).optional()
}).strict();

export const FileUncheckedCreateInputSchema: z.ZodType<Prisma.FileUncheckedCreateInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int(),
  sharepoint_id: z.string(),
  project_id: z.number().int(),
  folder_id: z.number().int(),
  source_file_id: z.number().int().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  chunks: z.lazy(() => TextChunkUncheckedCreateNestedManyWithoutFileInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedCreateNestedManyWithoutFileInputSchema).optional(),
  image: z.lazy(() => ImageUncheckedCreateNestedManyWithoutFileInputSchema).optional()
}).strict();

export const FileUpdateInputSchema: z.ZodType<Prisma.FileUpdateInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  mime_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  size_bytes: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  source_file_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  project: z.lazy(() => ProjectUpdateOneRequiredWithoutFileNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUpdateOneRequiredWithoutFilesNestedInputSchema).optional(),
  chunks: z.lazy(() => TextChunkUpdateManyWithoutFileNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUpdateManyWithoutFileNestedInputSchema).optional(),
  image: z.lazy(() => ImageUpdateManyWithoutFileNestedInputSchema).optional()
}).strict();

export const FileUncheckedUpdateInputSchema: z.ZodType<Prisma.FileUncheckedUpdateInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  mime_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  size_bytes: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  folder_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  source_file_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  chunks: z.lazy(() => TextChunkUncheckedUpdateManyWithoutFileNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedUpdateManyWithoutFileNestedInputSchema).optional(),
  image: z.lazy(() => ImageUncheckedUpdateManyWithoutFileNestedInputSchema).optional()
}).strict();

export const FileCreateManyInputSchema: z.ZodType<Prisma.FileCreateManyInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int(),
  sharepoint_id: z.string(),
  project_id: z.number().int(),
  folder_id: z.number().int(),
  source_file_id: z.number().int().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  chain_of_thought_uuid: z.string().optional().nullable()
}).strict();

export const FileUpdateManyMutationInputSchema: z.ZodType<Prisma.FileUpdateManyMutationInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  mime_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  size_bytes: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  source_file_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
}).strict();

export const FileUncheckedUpdateManyInputSchema: z.ZodType<Prisma.FileUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  mime_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  size_bytes: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  folder_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  source_file_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
}).strict();

export const LogEventCreateInputSchema: z.ZodType<Prisma.LogEventCreateInput> = z.object({
  id: z.string().cuid().optional(),
  event_type: z.string(),
  message: z.string().optional().nullable(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  user_id: z.string().optional().nullable(),
  event_time: z.coerce.date().optional()
}).strict();

export const LogEventUncheckedCreateInputSchema: z.ZodType<Prisma.LogEventUncheckedCreateInput> = z.object({
  id: z.string().cuid().optional(),
  event_type: z.string(),
  message: z.string().optional().nullable(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  user_id: z.string().optional().nullable(),
  event_time: z.coerce.date().optional()
}).strict();

export const LogEventUpdateInputSchema: z.ZodType<Prisma.LogEventUpdateInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  event_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  message: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  user_id: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  event_time: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const LogEventUncheckedUpdateInputSchema: z.ZodType<Prisma.LogEventUncheckedUpdateInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  event_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  message: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  user_id: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  event_time: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const LogEventCreateManyInputSchema: z.ZodType<Prisma.LogEventCreateManyInput> = z.object({
  id: z.string().cuid().optional(),
  event_type: z.string(),
  message: z.string().optional().nullable(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  user_id: z.string().optional().nullable(),
  event_time: z.coerce.date().optional()
}).strict();

export const LogEventUpdateManyMutationInputSchema: z.ZodType<Prisma.LogEventUpdateManyMutationInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  event_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  message: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  user_id: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  event_time: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const LogEventUncheckedUpdateManyInputSchema: z.ZodType<Prisma.LogEventUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  event_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  message: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  user_id: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  event_time: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AccountCreateInputSchema: z.ZodType<Prisma.AccountCreateInput> = z.object({
  id: z.string().cuid().optional(),
  type: z.string(),
  provider: z.string(),
  providerAccountId: z.string(),
  refresh_token: z.string().optional().nullable(),
  access_token: z.string().optional().nullable(),
  expires_at: z.number().int().optional().nullable(),
  token_type: z.string().optional().nullable(),
  scope: z.string().optional().nullable(),
  id_token: z.string().optional().nullable(),
  session_state: z.string().optional().nullable(),
  refresh_token_expires_in: z.number().int().optional().nullable(),
  user: z.lazy(() => UserCreateNestedOneWithoutAccountsInputSchema)
}).strict();

export const AccountUncheckedCreateInputSchema: z.ZodType<Prisma.AccountUncheckedCreateInput> = z.object({
  id: z.string().cuid().optional(),
  userId: z.string(),
  type: z.string(),
  provider: z.string(),
  providerAccountId: z.string(),
  refresh_token: z.string().optional().nullable(),
  access_token: z.string().optional().nullable(),
  expires_at: z.number().int().optional().nullable(),
  token_type: z.string().optional().nullable(),
  scope: z.string().optional().nullable(),
  id_token: z.string().optional().nullable(),
  session_state: z.string().optional().nullable(),
  refresh_token_expires_in: z.number().int().optional().nullable()
}).strict();

export const AccountUpdateInputSchema: z.ZodType<Prisma.AccountUpdateInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  provider: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerAccountId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  refresh_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  access_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  expires_at: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  token_type: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  scope: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  id_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  session_state: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  refresh_token_expires_in: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  user: z.lazy(() => UserUpdateOneRequiredWithoutAccountsNestedInputSchema).optional()
}).strict();

export const AccountUncheckedUpdateInputSchema: z.ZodType<Prisma.AccountUncheckedUpdateInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  userId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  provider: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerAccountId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  refresh_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  access_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  expires_at: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  token_type: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  scope: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  id_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  session_state: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  refresh_token_expires_in: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
}).strict();

export const AccountCreateManyInputSchema: z.ZodType<Prisma.AccountCreateManyInput> = z.object({
  id: z.string().cuid().optional(),
  userId: z.string(),
  type: z.string(),
  provider: z.string(),
  providerAccountId: z.string(),
  refresh_token: z.string().optional().nullable(),
  access_token: z.string().optional().nullable(),
  expires_at: z.number().int().optional().nullable(),
  token_type: z.string().optional().nullable(),
  scope: z.string().optional().nullable(),
  id_token: z.string().optional().nullable(),
  session_state: z.string().optional().nullable(),
  refresh_token_expires_in: z.number().int().optional().nullable()
}).strict();

export const AccountUpdateManyMutationInputSchema: z.ZodType<Prisma.AccountUpdateManyMutationInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  provider: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerAccountId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  refresh_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  access_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  expires_at: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  token_type: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  scope: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  id_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  session_state: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  refresh_token_expires_in: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
}).strict();

export const AccountUncheckedUpdateManyInputSchema: z.ZodType<Prisma.AccountUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  userId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  provider: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerAccountId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  refresh_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  access_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  expires_at: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  token_type: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  scope: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  id_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  session_state: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  refresh_token_expires_in: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
}).strict();

export const SessionCreateInputSchema: z.ZodType<Prisma.SessionCreateInput> = z.object({
  id: z.string().cuid().optional(),
  sessionToken: z.string(),
  expires: z.coerce.date(),
  user: z.lazy(() => UserCreateNestedOneWithoutSessionsInputSchema)
}).strict();

export const SessionUncheckedCreateInputSchema: z.ZodType<Prisma.SessionUncheckedCreateInput> = z.object({
  id: z.string().cuid().optional(),
  sessionToken: z.string(),
  userId: z.string(),
  expires: z.coerce.date()
}).strict();

export const SessionUpdateInputSchema: z.ZodType<Prisma.SessionUpdateInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sessionToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  expires: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  user: z.lazy(() => UserUpdateOneRequiredWithoutSessionsNestedInputSchema).optional()
}).strict();

export const SessionUncheckedUpdateInputSchema: z.ZodType<Prisma.SessionUncheckedUpdateInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sessionToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  userId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  expires: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const SessionCreateManyInputSchema: z.ZodType<Prisma.SessionCreateManyInput> = z.object({
  id: z.string().cuid().optional(),
  sessionToken: z.string(),
  userId: z.string(),
  expires: z.coerce.date()
}).strict();

export const SessionUpdateManyMutationInputSchema: z.ZodType<Prisma.SessionUpdateManyMutationInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sessionToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  expires: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const SessionUncheckedUpdateManyInputSchema: z.ZodType<Prisma.SessionUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sessionToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  userId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  expires: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const UserCreateInputSchema: z.ZodType<Prisma.UserCreateInput> = z.object({
  id: z.string().cuid().optional(),
  name: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  emailVerified: z.coerce.date().optional().nullable(),
  image: z.string().optional().nullable(),
  credits: z.number().int().optional(),
  phone_number: z.string().optional().nullable(),
  office_address: z.string().optional().nullable(),
  office_city: z.string().optional().nullable(),
  office_state: z.string().optional().nullable(),
  office_zip: z.string().optional().nullable(),
  business_website: z.string().optional().nullable(),
  cim_cover_email: z.string().optional().nullable(),
  accounts: z.lazy(() => AccountCreateNestedManyWithoutUserInputSchema).optional(),
  sessions: z.lazy(() => SessionCreateNestedManyWithoutUserInputSchema).optional(),
  projects: z.lazy(() => ProjectCreateNestedManyWithoutUserInputSchema).optional(),
  checkout_sessions: z.lazy(() => CheckoutSessionCreateNestedManyWithoutUserInputSchema).optional()
}).strict();

export const UserUncheckedCreateInputSchema: z.ZodType<Prisma.UserUncheckedCreateInput> = z.object({
  id: z.string().cuid().optional(),
  name: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  emailVerified: z.coerce.date().optional().nullable(),
  image: z.string().optional().nullable(),
  credits: z.number().int().optional(),
  phone_number: z.string().optional().nullable(),
  office_address: z.string().optional().nullable(),
  office_city: z.string().optional().nullable(),
  office_state: z.string().optional().nullable(),
  office_zip: z.string().optional().nullable(),
  business_website: z.string().optional().nullable(),
  cim_cover_email: z.string().optional().nullable(),
  accounts: z.lazy(() => AccountUncheckedCreateNestedManyWithoutUserInputSchema).optional(),
  sessions: z.lazy(() => SessionUncheckedCreateNestedManyWithoutUserInputSchema).optional(),
  projects: z.lazy(() => ProjectUncheckedCreateNestedManyWithoutUserInputSchema).optional(),
  checkout_sessions: z.lazy(() => CheckoutSessionUncheckedCreateNestedManyWithoutUserInputSchema).optional()
}).strict();

export const UserUpdateInputSchema: z.ZodType<Prisma.UserUpdateInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  emailVerified: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  credits: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  phone_number: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_address: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_city: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_state: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_zip: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  business_website: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  cim_cover_email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  accounts: z.lazy(() => AccountUpdateManyWithoutUserNestedInputSchema).optional(),
  sessions: z.lazy(() => SessionUpdateManyWithoutUserNestedInputSchema).optional(),
  projects: z.lazy(() => ProjectUpdateManyWithoutUserNestedInputSchema).optional(),
  checkout_sessions: z.lazy(() => CheckoutSessionUpdateManyWithoutUserNestedInputSchema).optional()
}).strict();

export const UserUncheckedUpdateInputSchema: z.ZodType<Prisma.UserUncheckedUpdateInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  emailVerified: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  credits: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  phone_number: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_address: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_city: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_state: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_zip: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  business_website: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  cim_cover_email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  accounts: z.lazy(() => AccountUncheckedUpdateManyWithoutUserNestedInputSchema).optional(),
  sessions: z.lazy(() => SessionUncheckedUpdateManyWithoutUserNestedInputSchema).optional(),
  projects: z.lazy(() => ProjectUncheckedUpdateManyWithoutUserNestedInputSchema).optional(),
  checkout_sessions: z.lazy(() => CheckoutSessionUncheckedUpdateManyWithoutUserNestedInputSchema).optional()
}).strict();

export const UserCreateManyInputSchema: z.ZodType<Prisma.UserCreateManyInput> = z.object({
  id: z.string().cuid().optional(),
  name: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  emailVerified: z.coerce.date().optional().nullable(),
  image: z.string().optional().nullable(),
  credits: z.number().int().optional(),
  phone_number: z.string().optional().nullable(),
  office_address: z.string().optional().nullable(),
  office_city: z.string().optional().nullable(),
  office_state: z.string().optional().nullable(),
  office_zip: z.string().optional().nullable(),
  business_website: z.string().optional().nullable(),
  cim_cover_email: z.string().optional().nullable()
}).strict();

export const UserUpdateManyMutationInputSchema: z.ZodType<Prisma.UserUpdateManyMutationInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  emailVerified: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  credits: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  phone_number: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_address: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_city: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_state: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_zip: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  business_website: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  cim_cover_email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
}).strict();

export const UserUncheckedUpdateManyInputSchema: z.ZodType<Prisma.UserUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  emailVerified: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  credits: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  phone_number: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_address: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_city: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_state: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_zip: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  business_website: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  cim_cover_email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
}).strict();

export const VerificationTokenCreateInputSchema: z.ZodType<Prisma.VerificationTokenCreateInput> = z.object({
  identifier: z.string(),
  token: z.string(),
  expires: z.coerce.date()
}).strict();

export const VerificationTokenUncheckedCreateInputSchema: z.ZodType<Prisma.VerificationTokenUncheckedCreateInput> = z.object({
  identifier: z.string(),
  token: z.string(),
  expires: z.coerce.date()
}).strict();

export const VerificationTokenUpdateInputSchema: z.ZodType<Prisma.VerificationTokenUpdateInput> = z.object({
  identifier: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  token: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  expires: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const VerificationTokenUncheckedUpdateInputSchema: z.ZodType<Prisma.VerificationTokenUncheckedUpdateInput> = z.object({
  identifier: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  token: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  expires: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const VerificationTokenCreateManyInputSchema: z.ZodType<Prisma.VerificationTokenCreateManyInput> = z.object({
  identifier: z.string(),
  token: z.string(),
  expires: z.coerce.date()
}).strict();

export const VerificationTokenUpdateManyMutationInputSchema: z.ZodType<Prisma.VerificationTokenUpdateManyMutationInput> = z.object({
  identifier: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  token: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  expires: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const VerificationTokenUncheckedUpdateManyInputSchema: z.ZodType<Prisma.VerificationTokenUncheckedUpdateManyInput> = z.object({
  identifier: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  token: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  expires: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const CheckoutSessionCreateInputSchema: z.ZodType<Prisma.CheckoutSessionCreateInput> = z.object({
  id: z.string().cuid().optional(),
  stripe_session_id: z.string(),
  credited: z.boolean().optional(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  user: z.lazy(() => UserCreateNestedOneWithoutCheckout_sessionsInputSchema)
}).strict();

export const CheckoutSessionUncheckedCreateInputSchema: z.ZodType<Prisma.CheckoutSessionUncheckedCreateInput> = z.object({
  id: z.string().cuid().optional(),
  stripe_session_id: z.string(),
  user_id: z.string(),
  credited: z.boolean().optional(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const CheckoutSessionUpdateInputSchema: z.ZodType<Prisma.CheckoutSessionUpdateInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  stripe_session_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  credited: z.union([ z.boolean(),z.lazy(() => BoolFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  user: z.lazy(() => UserUpdateOneRequiredWithoutCheckout_sessionsNestedInputSchema).optional()
}).strict();

export const CheckoutSessionUncheckedUpdateInputSchema: z.ZodType<Prisma.CheckoutSessionUncheckedUpdateInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  stripe_session_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  user_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  credited: z.union([ z.boolean(),z.lazy(() => BoolFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const CheckoutSessionCreateManyInputSchema: z.ZodType<Prisma.CheckoutSessionCreateManyInput> = z.object({
  id: z.string().cuid().optional(),
  stripe_session_id: z.string(),
  user_id: z.string(),
  credited: z.boolean().optional(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const CheckoutSessionUpdateManyMutationInputSchema: z.ZodType<Prisma.CheckoutSessionUpdateManyMutationInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  stripe_session_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  credited: z.union([ z.boolean(),z.lazy(() => BoolFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const CheckoutSessionUncheckedUpdateManyInputSchema: z.ZodType<Prisma.CheckoutSessionUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  stripe_session_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  user_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  credited: z.union([ z.boolean(),z.lazy(() => BoolFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const DocumentTextCreateInputSchema: z.ZodType<Prisma.DocumentTextCreateInput> = z.object({
  type: z.string(),
  page_number: z.number().int().optional(),
  text: z.string(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.number().int().optional().nullable(),
  document_type: z.lazy(() => DocumentTypeSchema).optional().nullable(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  file: z.lazy(() => FileCreateNestedOneWithoutDocumentTextInputSchema),
  project: z.lazy(() => ProjectCreateNestedOneWithoutDocumentTextInputSchema),
  chunks: z.lazy(() => TextChunkCreateNestedManyWithoutDocument_textInputSchema).optional()
}).strict();

export const DocumentTextUncheckedCreateInputSchema: z.ZodType<Prisma.DocumentTextUncheckedCreateInput> = z.object({
  id: z.number().int().optional(),
  type: z.string(),
  page_number: z.number().int().optional(),
  file_id: z.number().int(),
  project_id: z.number().int(),
  text: z.string(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.number().int().optional().nullable(),
  document_type: z.lazy(() => DocumentTypeSchema).optional().nullable(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  chunks: z.lazy(() => TextChunkUncheckedCreateNestedManyWithoutDocument_textInputSchema).optional()
}).strict();

export const DocumentTextUpdateInputSchema: z.ZodType<Prisma.DocumentTextUpdateInput> = z.object({
  type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  page_number: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  document_type: z.union([ z.lazy(() => DocumentTypeSchema),z.lazy(() => NullableEnumDocumentTypeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  file: z.lazy(() => FileUpdateOneRequiredWithoutDocumentTextNestedInputSchema).optional(),
  project: z.lazy(() => ProjectUpdateOneRequiredWithoutDocumentTextNestedInputSchema).optional(),
  chunks: z.lazy(() => TextChunkUpdateManyWithoutDocument_textNestedInputSchema).optional()
}).strict();

export const DocumentTextUncheckedUpdateInputSchema: z.ZodType<Prisma.DocumentTextUncheckedUpdateInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  page_number: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  file_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  document_type: z.union([ z.lazy(() => DocumentTypeSchema),z.lazy(() => NullableEnumDocumentTypeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  chunks: z.lazy(() => TextChunkUncheckedUpdateManyWithoutDocument_textNestedInputSchema).optional()
}).strict();

export const DocumentTextCreateManyInputSchema: z.ZodType<Prisma.DocumentTextCreateManyInput> = z.object({
  id: z.number().int().optional(),
  type: z.string(),
  page_number: z.number().int().optional(),
  file_id: z.number().int(),
  project_id: z.number().int(),
  text: z.string(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.number().int().optional().nullable(),
  document_type: z.lazy(() => DocumentTypeSchema).optional().nullable(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const DocumentTextUpdateManyMutationInputSchema: z.ZodType<Prisma.DocumentTextUpdateManyMutationInput> = z.object({
  type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  page_number: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  document_type: z.union([ z.lazy(() => DocumentTypeSchema),z.lazy(() => NullableEnumDocumentTypeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const DocumentTextUncheckedUpdateManyInputSchema: z.ZodType<Prisma.DocumentTextUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  page_number: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  file_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  document_type: z.union([ z.lazy(() => DocumentTypeSchema),z.lazy(() => NullableEnumDocumentTypeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const MetaDataCreateInputSchema: z.ZodType<Prisma.MetaDataCreateInput> = z.object({
  key: z.string(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  project: z.lazy(() => ProjectCreateNestedOneWithoutMetaDataInputSchema)
}).strict();

export const MetaDataUncheckedCreateInputSchema: z.ZodType<Prisma.MetaDataUncheckedCreateInput> = z.object({
  project_id: z.number().int(),
  key: z.string(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const MetaDataUpdateInputSchema: z.ZodType<Prisma.MetaDataUpdateInput> = z.object({
  key: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  project: z.lazy(() => ProjectUpdateOneRequiredWithoutMetaDataNestedInputSchema).optional()
}).strict();

export const MetaDataUncheckedUpdateInputSchema: z.ZodType<Prisma.MetaDataUncheckedUpdateInput> = z.object({
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  key: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const MetaDataCreateManyInputSchema: z.ZodType<Prisma.MetaDataCreateManyInput> = z.object({
  project_id: z.number().int(),
  key: z.string(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const MetaDataUpdateManyMutationInputSchema: z.ZodType<Prisma.MetaDataUpdateManyMutationInput> = z.object({
  key: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const MetaDataUncheckedUpdateManyInputSchema: z.ZodType<Prisma.MetaDataUncheckedUpdateManyInput> = z.object({
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  key: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const UserSettingCreateInputSchema: z.ZodType<Prisma.UserSettingCreateInput> = z.object({
  user_id: z.string(),
  key: z.string(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const UserSettingUncheckedCreateInputSchema: z.ZodType<Prisma.UserSettingUncheckedCreateInput> = z.object({
  user_id: z.string(),
  key: z.string(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const UserSettingUpdateInputSchema: z.ZodType<Prisma.UserSettingUpdateInput> = z.object({
  user_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  key: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const UserSettingUncheckedUpdateInputSchema: z.ZodType<Prisma.UserSettingUncheckedUpdateInput> = z.object({
  user_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  key: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const UserSettingCreateManyInputSchema: z.ZodType<Prisma.UserSettingCreateManyInput> = z.object({
  user_id: z.string(),
  key: z.string(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const UserSettingUpdateManyMutationInputSchema: z.ZodType<Prisma.UserSettingUpdateManyMutationInput> = z.object({
  user_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  key: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const UserSettingUncheckedUpdateManyInputSchema: z.ZodType<Prisma.UserSettingUncheckedUpdateManyInput> = z.object({
  user_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  key: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const GenDocSectionCreateInputSchema: z.ZodType<Prisma.GenDocSectionCreateInput> = z.object({
  sort_order: z.number().int(),
  title: z.string(),
  narrative: z.string(),
  sources: z.union([ z.lazy(() => GenDocSectionCreatesourcesInputSchema),InputJsonValueSchema.array() ]).optional(),
  charts: z.union([ z.lazy(() => GenDocSectionCreatechartsInputSchema),InputJsonValueSchema.array() ]).optional(),
  markdown_content: z.string().optional().nullable(),
  structured_content: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  project: z.lazy(() => ProjectCreateNestedOneWithoutGenDocSectionsInputSchema)
}).strict();

export const GenDocSectionUncheckedCreateInputSchema: z.ZodType<Prisma.GenDocSectionUncheckedCreateInput> = z.object({
  id: z.number().int().optional(),
  project_id: z.number().int(),
  sort_order: z.number().int(),
  title: z.string(),
  narrative: z.string(),
  sources: z.union([ z.lazy(() => GenDocSectionCreatesourcesInputSchema),InputJsonValueSchema.array() ]).optional(),
  charts: z.union([ z.lazy(() => GenDocSectionCreatechartsInputSchema),InputJsonValueSchema.array() ]).optional(),
  markdown_content: z.string().optional().nullable(),
  structured_content: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const GenDocSectionUpdateInputSchema: z.ZodType<Prisma.GenDocSectionUpdateInput> = z.object({
  sort_order: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  narrative: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sources: z.union([ z.lazy(() => GenDocSectionUpdatesourcesInputSchema),InputJsonValueSchema.array() ]).optional(),
  charts: z.union([ z.lazy(() => GenDocSectionUpdatechartsInputSchema),InputJsonValueSchema.array() ]).optional(),
  markdown_content: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  structured_content: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  project: z.lazy(() => ProjectUpdateOneRequiredWithoutGenDocSectionsNestedInputSchema).optional()
}).strict();

export const GenDocSectionUncheckedUpdateInputSchema: z.ZodType<Prisma.GenDocSectionUncheckedUpdateInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  sort_order: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  narrative: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sources: z.union([ z.lazy(() => GenDocSectionUpdatesourcesInputSchema),InputJsonValueSchema.array() ]).optional(),
  charts: z.union([ z.lazy(() => GenDocSectionUpdatechartsInputSchema),InputJsonValueSchema.array() ]).optional(),
  markdown_content: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  structured_content: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const GenDocSectionCreateManyInputSchema: z.ZodType<Prisma.GenDocSectionCreateManyInput> = z.object({
  id: z.number().int().optional(),
  project_id: z.number().int(),
  sort_order: z.number().int(),
  title: z.string(),
  narrative: z.string(),
  sources: z.union([ z.lazy(() => GenDocSectionCreatesourcesInputSchema),InputJsonValueSchema.array() ]).optional(),
  charts: z.union([ z.lazy(() => GenDocSectionCreatechartsInputSchema),InputJsonValueSchema.array() ]).optional(),
  markdown_content: z.string().optional().nullable(),
  structured_content: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const GenDocSectionUpdateManyMutationInputSchema: z.ZodType<Prisma.GenDocSectionUpdateManyMutationInput> = z.object({
  sort_order: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  narrative: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sources: z.union([ z.lazy(() => GenDocSectionUpdatesourcesInputSchema),InputJsonValueSchema.array() ]).optional(),
  charts: z.union([ z.lazy(() => GenDocSectionUpdatechartsInputSchema),InputJsonValueSchema.array() ]).optional(),
  markdown_content: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  structured_content: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const GenDocSectionUncheckedUpdateManyInputSchema: z.ZodType<Prisma.GenDocSectionUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  sort_order: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  narrative: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sources: z.union([ z.lazy(() => GenDocSectionUpdatesourcesInputSchema),InputJsonValueSchema.array() ]).optional(),
  charts: z.union([ z.lazy(() => GenDocSectionUpdatechartsInputSchema),InputJsonValueSchema.array() ]).optional(),
  markdown_content: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  structured_content: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AICallCreateInputSchema: z.ZodType<Prisma.AICallCreateInput> = z.object({
  chain_of_thought_uuid: z.string(),
  version: z.number().int(),
  purpose: z.string(),
  prompt: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  response: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  project_id: z.number().int(),
  user_id: z.string(),
  duration_ms: z.number().int(),
  created_at: z.coerce.date().optional()
}).strict();

export const AICallUncheckedCreateInputSchema: z.ZodType<Prisma.AICallUncheckedCreateInput> = z.object({
  id: z.number().int().optional(),
  chain_of_thought_uuid: z.string(),
  version: z.number().int(),
  purpose: z.string(),
  prompt: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  response: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  project_id: z.number().int(),
  user_id: z.string(),
  duration_ms: z.number().int(),
  created_at: z.coerce.date().optional()
}).strict();

export const AICallUpdateInputSchema: z.ZodType<Prisma.AICallUpdateInput> = z.object({
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  version: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  purpose: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  prompt: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  response: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  user_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  duration_ms: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AICallUncheckedUpdateInputSchema: z.ZodType<Prisma.AICallUncheckedUpdateInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  version: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  purpose: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  prompt: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  response: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  user_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  duration_ms: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AICallCreateManyInputSchema: z.ZodType<Prisma.AICallCreateManyInput> = z.object({
  id: z.number().int().optional(),
  chain_of_thought_uuid: z.string(),
  version: z.number().int(),
  purpose: z.string(),
  prompt: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  response: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  project_id: z.number().int(),
  user_id: z.string(),
  duration_ms: z.number().int(),
  created_at: z.coerce.date().optional()
}).strict();

export const AICallUpdateManyMutationInputSchema: z.ZodType<Prisma.AICallUpdateManyMutationInput> = z.object({
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  version: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  purpose: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  prompt: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  response: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  user_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  duration_ms: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AICallUncheckedUpdateManyInputSchema: z.ZodType<Prisma.AICallUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  version: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  purpose: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  prompt: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  response: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  user_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  duration_ms: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AnswerCreateInputSchema: z.ZodType<Prisma.AnswerCreateInput> = z.object({
  question_key: z.string(),
  section: z.string(),
  rephrased_question: z.string(),
  answer_type: z.string(),
  distance_to_original_question: z.number(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  project: z.lazy(() => ProjectCreateNestedOneWithoutAnswersInputSchema)
}).strict();

export const AnswerUncheckedCreateInputSchema: z.ZodType<Prisma.AnswerUncheckedCreateInput> = z.object({
  answer_id: z.number().int().optional(),
  project_id: z.number().int(),
  question_key: z.string(),
  section: z.string(),
  rephrased_question: z.string(),
  answer_type: z.string(),
  distance_to_original_question: z.number(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const AnswerUpdateInputSchema: z.ZodType<Prisma.AnswerUpdateInput> = z.object({
  question_key: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  section: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  rephrased_question: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  answer_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  distance_to_original_question: z.union([ z.number(),z.lazy(() => FloatFieldUpdateOperationsInputSchema) ]).optional(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  project: z.lazy(() => ProjectUpdateOneRequiredWithoutAnswersNestedInputSchema).optional()
}).strict();

export const AnswerUncheckedUpdateInputSchema: z.ZodType<Prisma.AnswerUncheckedUpdateInput> = z.object({
  answer_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  question_key: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  section: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  rephrased_question: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  answer_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  distance_to_original_question: z.union([ z.number(),z.lazy(() => FloatFieldUpdateOperationsInputSchema) ]).optional(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AnswerCreateManyInputSchema: z.ZodType<Prisma.AnswerCreateManyInput> = z.object({
  answer_id: z.number().int().optional(),
  project_id: z.number().int(),
  question_key: z.string(),
  section: z.string(),
  rephrased_question: z.string(),
  answer_type: z.string(),
  distance_to_original_question: z.number(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const AnswerUpdateManyMutationInputSchema: z.ZodType<Prisma.AnswerUpdateManyMutationInput> = z.object({
  question_key: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  section: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  rephrased_question: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  answer_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  distance_to_original_question: z.union([ z.number(),z.lazy(() => FloatFieldUpdateOperationsInputSchema) ]).optional(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AnswerUncheckedUpdateManyInputSchema: z.ZodType<Prisma.AnswerUncheckedUpdateManyInput> = z.object({
  answer_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  question_key: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  section: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  rephrased_question: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  answer_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  distance_to_original_question: z.union([ z.number(),z.lazy(() => FloatFieldUpdateOperationsInputSchema) ]).optional(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const ImageCreateInputSchema: z.ZodType<Prisma.ImageCreateInput> = z.object({
  id: z.string().cuid().optional(),
  width: z.number().int(),
  height: z.number().int(),
  is_photo: z.boolean().optional().nullable(),
  image_category: z.string().optional().nullable(),
  upload_source: z.lazy(() => ImageUploadSourceSchema),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  file: z.lazy(() => FileCreateNestedOneWithoutImageInputSchema),
  logo_for_project: z.lazy(() => ProjectCreateNestedOneWithoutSeller_logoInputSchema).optional()
}).strict();

export const ImageUncheckedCreateInputSchema: z.ZodType<Prisma.ImageUncheckedCreateInput> = z.object({
  id: z.string().cuid().optional(),
  file_id: z.number().int(),
  width: z.number().int(),
  height: z.number().int(),
  is_photo: z.boolean().optional().nullable(),
  image_category: z.string().optional().nullable(),
  upload_source: z.lazy(() => ImageUploadSourceSchema),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  logo_for_project: z.lazy(() => ProjectUncheckedCreateNestedOneWithoutSeller_logoInputSchema).optional()
}).strict();

export const ImageUpdateInputSchema: z.ZodType<Prisma.ImageUpdateInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  width: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  height: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  is_photo: z.union([ z.boolean(),z.lazy(() => NullableBoolFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image_category: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  upload_source: z.union([ z.lazy(() => ImageUploadSourceSchema),z.lazy(() => EnumImageUploadSourceFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  file: z.lazy(() => FileUpdateOneRequiredWithoutImageNestedInputSchema).optional(),
  logo_for_project: z.lazy(() => ProjectUpdateOneWithoutSeller_logoNestedInputSchema).optional()
}).strict();

export const ImageUncheckedUpdateInputSchema: z.ZodType<Prisma.ImageUncheckedUpdateInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  file_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  width: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  height: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  is_photo: z.union([ z.boolean(),z.lazy(() => NullableBoolFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image_category: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  upload_source: z.union([ z.lazy(() => ImageUploadSourceSchema),z.lazy(() => EnumImageUploadSourceFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  logo_for_project: z.lazy(() => ProjectUncheckedUpdateOneWithoutSeller_logoNestedInputSchema).optional()
}).strict();

export const ImageCreateManyInputSchema: z.ZodType<Prisma.ImageCreateManyInput> = z.object({
  id: z.string().cuid().optional(),
  file_id: z.number().int(),
  width: z.number().int(),
  height: z.number().int(),
  is_photo: z.boolean().optional().nullable(),
  image_category: z.string().optional().nullable(),
  upload_source: z.lazy(() => ImageUploadSourceSchema),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const ImageUpdateManyMutationInputSchema: z.ZodType<Prisma.ImageUpdateManyMutationInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  width: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  height: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  is_photo: z.union([ z.boolean(),z.lazy(() => NullableBoolFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image_category: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  upload_source: z.union([ z.lazy(() => ImageUploadSourceSchema),z.lazy(() => EnumImageUploadSourceFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const ImageUncheckedUpdateManyInputSchema: z.ZodType<Prisma.ImageUncheckedUpdateManyInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  file_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  width: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  height: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  is_photo: z.union([ z.boolean(),z.lazy(() => NullableBoolFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image_category: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  upload_source: z.union([ z.lazy(() => ImageUploadSourceSchema),z.lazy(() => EnumImageUploadSourceFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const IntFilterSchema: z.ZodType<Prisma.IntFilter> = z.object({
  equals: z.number().optional(),
  in: z.number().array().optional(),
  notIn: z.number().array().optional(),
  lt: z.number().optional(),
  lte: z.number().optional(),
  gt: z.number().optional(),
  gte: z.number().optional(),
  not: z.union([ z.number(),z.lazy(() => NestedIntFilterSchema) ]).optional(),
}).strict();

export const StringFilterSchema: z.ZodType<Prisma.StringFilter> = z.object({
  equals: z.string().optional(),
  in: z.string().array().optional(),
  notIn: z.string().array().optional(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  contains: z.string().optional(),
  startsWith: z.string().optional(),
  endsWith: z.string().optional(),
  mode: z.lazy(() => QueryModeSchema).optional(),
  not: z.union([ z.string(),z.lazy(() => NestedStringFilterSchema) ]).optional(),
}).strict();

export const EnumTextChunkTypeFilterSchema: z.ZodType<Prisma.EnumTextChunkTypeFilter> = z.object({
  equals: z.lazy(() => TextChunkTypeSchema).optional(),
  in: z.lazy(() => TextChunkTypeSchema).array().optional(),
  notIn: z.lazy(() => TextChunkTypeSchema).array().optional(),
  not: z.union([ z.lazy(() => TextChunkTypeSchema),z.lazy(() => NestedEnumTextChunkTypeFilterSchema) ]).optional(),
}).strict();

export const IntNullableFilterSchema: z.ZodType<Prisma.IntNullableFilter> = z.object({
  equals: z.number().optional().nullable(),
  in: z.number().array().optional().nullable(),
  notIn: z.number().array().optional().nullable(),
  lt: z.number().optional(),
  lte: z.number().optional(),
  gt: z.number().optional(),
  gte: z.number().optional(),
  not: z.union([ z.number(),z.lazy(() => NestedIntNullableFilterSchema) ]).optional().nullable(),
}).strict();

export const DateTimeFilterSchema: z.ZodType<Prisma.DateTimeFilter> = z.object({
  equals: z.coerce.date().optional(),
  in: z.coerce.date().array().optional(),
  notIn: z.coerce.date().array().optional(),
  lt: z.coerce.date().optional(),
  lte: z.coerce.date().optional(),
  gt: z.coerce.date().optional(),
  gte: z.coerce.date().optional(),
  not: z.union([ z.coerce.date(),z.lazy(() => NestedDateTimeFilterSchema) ]).optional(),
}).strict();

export const DocumentTextNullableRelationFilterSchema: z.ZodType<Prisma.DocumentTextNullableRelationFilter> = z.object({
  is: z.lazy(() => DocumentTextWhereInputSchema).optional().nullable(),
  isNot: z.lazy(() => DocumentTextWhereInputSchema).optional().nullable()
}).strict();

export const FileRelationFilterSchema: z.ZodType<Prisma.FileRelationFilter> = z.object({
  is: z.lazy(() => FileWhereInputSchema).optional(),
  isNot: z.lazy(() => FileWhereInputSchema).optional()
}).strict();

export const ProjectRelationFilterSchema: z.ZodType<Prisma.ProjectRelationFilter> = z.object({
  is: z.lazy(() => ProjectWhereInputSchema).optional(),
  isNot: z.lazy(() => ProjectWhereInputSchema).optional()
}).strict();

export const SortOrderInputSchema: z.ZodType<Prisma.SortOrderInput> = z.object({
  sort: z.lazy(() => SortOrderSchema),
  nulls: z.lazy(() => NullsOrderSchema).optional()
}).strict();

export const TextChunkCountOrderByAggregateInputSchema: z.ZodType<Prisma.TextChunkCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  text: z.lazy(() => SortOrderSchema).optional(),
  type: z.lazy(() => SortOrderSchema).optional(),
  document_text_id: z.lazy(() => SortOrderSchema).optional(),
  file_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const TextChunkAvgOrderByAggregateInputSchema: z.ZodType<Prisma.TextChunkAvgOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  document_text_id: z.lazy(() => SortOrderSchema).optional(),
  file_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const TextChunkMaxOrderByAggregateInputSchema: z.ZodType<Prisma.TextChunkMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  text: z.lazy(() => SortOrderSchema).optional(),
  type: z.lazy(() => SortOrderSchema).optional(),
  document_text_id: z.lazy(() => SortOrderSchema).optional(),
  file_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const TextChunkMinOrderByAggregateInputSchema: z.ZodType<Prisma.TextChunkMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  text: z.lazy(() => SortOrderSchema).optional(),
  type: z.lazy(() => SortOrderSchema).optional(),
  document_text_id: z.lazy(() => SortOrderSchema).optional(),
  file_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const TextChunkSumOrderByAggregateInputSchema: z.ZodType<Prisma.TextChunkSumOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  document_text_id: z.lazy(() => SortOrderSchema).optional(),
  file_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const IntWithAggregatesFilterSchema: z.ZodType<Prisma.IntWithAggregatesFilter> = z.object({
  equals: z.number().optional(),
  in: z.number().array().optional(),
  notIn: z.number().array().optional(),
  lt: z.number().optional(),
  lte: z.number().optional(),
  gt: z.number().optional(),
  gte: z.number().optional(),
  not: z.union([ z.number(),z.lazy(() => NestedIntWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _avg: z.lazy(() => NestedFloatFilterSchema).optional(),
  _sum: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedIntFilterSchema).optional(),
  _max: z.lazy(() => NestedIntFilterSchema).optional()
}).strict();

export const StringWithAggregatesFilterSchema: z.ZodType<Prisma.StringWithAggregatesFilter> = z.object({
  equals: z.string().optional(),
  in: z.string().array().optional(),
  notIn: z.string().array().optional(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  contains: z.string().optional(),
  startsWith: z.string().optional(),
  endsWith: z.string().optional(),
  mode: z.lazy(() => QueryModeSchema).optional(),
  not: z.union([ z.string(),z.lazy(() => NestedStringWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedStringFilterSchema).optional(),
  _max: z.lazy(() => NestedStringFilterSchema).optional()
}).strict();

export const EnumTextChunkTypeWithAggregatesFilterSchema: z.ZodType<Prisma.EnumTextChunkTypeWithAggregatesFilter> = z.object({
  equals: z.lazy(() => TextChunkTypeSchema).optional(),
  in: z.lazy(() => TextChunkTypeSchema).array().optional(),
  notIn: z.lazy(() => TextChunkTypeSchema).array().optional(),
  not: z.union([ z.lazy(() => TextChunkTypeSchema),z.lazy(() => NestedEnumTextChunkTypeWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedEnumTextChunkTypeFilterSchema).optional(),
  _max: z.lazy(() => NestedEnumTextChunkTypeFilterSchema).optional()
}).strict();

export const IntNullableWithAggregatesFilterSchema: z.ZodType<Prisma.IntNullableWithAggregatesFilter> = z.object({
  equals: z.number().optional().nullable(),
  in: z.number().array().optional().nullable(),
  notIn: z.number().array().optional().nullable(),
  lt: z.number().optional(),
  lte: z.number().optional(),
  gt: z.number().optional(),
  gte: z.number().optional(),
  not: z.union([ z.number(),z.lazy(() => NestedIntNullableWithAggregatesFilterSchema) ]).optional().nullable(),
  _count: z.lazy(() => NestedIntNullableFilterSchema).optional(),
  _avg: z.lazy(() => NestedFloatNullableFilterSchema).optional(),
  _sum: z.lazy(() => NestedIntNullableFilterSchema).optional(),
  _min: z.lazy(() => NestedIntNullableFilterSchema).optional(),
  _max: z.lazy(() => NestedIntNullableFilterSchema).optional()
}).strict();

export const DateTimeWithAggregatesFilterSchema: z.ZodType<Prisma.DateTimeWithAggregatesFilter> = z.object({
  equals: z.coerce.date().optional(),
  in: z.coerce.date().array().optional(),
  notIn: z.coerce.date().array().optional(),
  lt: z.coerce.date().optional(),
  lte: z.coerce.date().optional(),
  gt: z.coerce.date().optional(),
  gte: z.coerce.date().optional(),
  not: z.union([ z.coerce.date(),z.lazy(() => NestedDateTimeWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedDateTimeFilterSchema).optional(),
  _max: z.lazy(() => NestedDateTimeFilterSchema).optional()
}).strict();

export const EnumProjectStateFilterSchema: z.ZodType<Prisma.EnumProjectStateFilter> = z.object({
  equals: z.lazy(() => ProjectStateSchema).optional(),
  in: z.lazy(() => ProjectStateSchema).array().optional(),
  notIn: z.lazy(() => ProjectStateSchema).array().optional(),
  not: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => NestedEnumProjectStateFilterSchema) ]).optional(),
}).strict();

export const StringNullableFilterSchema: z.ZodType<Prisma.StringNullableFilter> = z.object({
  equals: z.string().optional().nullable(),
  in: z.string().array().optional().nullable(),
  notIn: z.string().array().optional().nullable(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  contains: z.string().optional(),
  startsWith: z.string().optional(),
  endsWith: z.string().optional(),
  mode: z.lazy(() => QueryModeSchema).optional(),
  not: z.union([ z.string(),z.lazy(() => NestedStringNullableFilterSchema) ]).optional().nullable(),
}).strict();

export const UserRelationFilterSchema: z.ZodType<Prisma.UserRelationFilter> = z.object({
  is: z.lazy(() => UserWhereInputSchema).optional(),
  isNot: z.lazy(() => UserWhereInputSchema).optional()
}).strict();

export const ImageNullableRelationFilterSchema: z.ZodType<Prisma.ImageNullableRelationFilter> = z.object({
  is: z.lazy(() => ImageWhereInputSchema).optional().nullable(),
  isNot: z.lazy(() => ImageWhereInputSchema).optional().nullable()
}).strict();

export const TextChunkListRelationFilterSchema: z.ZodType<Prisma.TextChunkListRelationFilter> = z.object({
  every: z.lazy(() => TextChunkWhereInputSchema).optional(),
  some: z.lazy(() => TextChunkWhereInputSchema).optional(),
  none: z.lazy(() => TextChunkWhereInputSchema).optional()
}).strict();

export const FolderListRelationFilterSchema: z.ZodType<Prisma.FolderListRelationFilter> = z.object({
  every: z.lazy(() => FolderWhereInputSchema).optional(),
  some: z.lazy(() => FolderWhereInputSchema).optional(),
  none: z.lazy(() => FolderWhereInputSchema).optional()
}).strict();

export const FileListRelationFilterSchema: z.ZodType<Prisma.FileListRelationFilter> = z.object({
  every: z.lazy(() => FileWhereInputSchema).optional(),
  some: z.lazy(() => FileWhereInputSchema).optional(),
  none: z.lazy(() => FileWhereInputSchema).optional()
}).strict();

export const DocumentTextListRelationFilterSchema: z.ZodType<Prisma.DocumentTextListRelationFilter> = z.object({
  every: z.lazy(() => DocumentTextWhereInputSchema).optional(),
  some: z.lazy(() => DocumentTextWhereInputSchema).optional(),
  none: z.lazy(() => DocumentTextWhereInputSchema).optional()
}).strict();

export const GenDocSectionListRelationFilterSchema: z.ZodType<Prisma.GenDocSectionListRelationFilter> = z.object({
  every: z.lazy(() => GenDocSectionWhereInputSchema).optional(),
  some: z.lazy(() => GenDocSectionWhereInputSchema).optional(),
  none: z.lazy(() => GenDocSectionWhereInputSchema).optional()
}).strict();

export const MetaDataListRelationFilterSchema: z.ZodType<Prisma.MetaDataListRelationFilter> = z.object({
  every: z.lazy(() => MetaDataWhereInputSchema).optional(),
  some: z.lazy(() => MetaDataWhereInputSchema).optional(),
  none: z.lazy(() => MetaDataWhereInputSchema).optional()
}).strict();

export const AnswerListRelationFilterSchema: z.ZodType<Prisma.AnswerListRelationFilter> = z.object({
  every: z.lazy(() => AnswerWhereInputSchema).optional(),
  some: z.lazy(() => AnswerWhereInputSchema).optional(),
  none: z.lazy(() => AnswerWhereInputSchema).optional()
}).strict();

export const TextChunkOrderByRelationAggregateInputSchema: z.ZodType<Prisma.TextChunkOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const FolderOrderByRelationAggregateInputSchema: z.ZodType<Prisma.FolderOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const FileOrderByRelationAggregateInputSchema: z.ZodType<Prisma.FileOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const DocumentTextOrderByRelationAggregateInputSchema: z.ZodType<Prisma.DocumentTextOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const GenDocSectionOrderByRelationAggregateInputSchema: z.ZodType<Prisma.GenDocSectionOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const MetaDataOrderByRelationAggregateInputSchema: z.ZodType<Prisma.MetaDataOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AnswerOrderByRelationAggregateInputSchema: z.ZodType<Prisma.AnswerOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const ProjectUser_idNameCompoundUniqueInputSchema: z.ZodType<Prisma.ProjectUser_idNameCompoundUniqueInput> = z.object({
  user_id: z.string(),
  name: z.string()
}).strict();

export const ProjectCountOrderByAggregateInputSchema: z.ZodType<Prisma.ProjectCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  user_id: z.lazy(() => SortOrderSchema).optional(),
  state: z.lazy(() => SortOrderSchema).optional(),
  website_url: z.lazy(() => SortOrderSchema).optional(),
  seller_logo_id: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const ProjectAvgOrderByAggregateInputSchema: z.ZodType<Prisma.ProjectAvgOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const ProjectMaxOrderByAggregateInputSchema: z.ZodType<Prisma.ProjectMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  user_id: z.lazy(() => SortOrderSchema).optional(),
  state: z.lazy(() => SortOrderSchema).optional(),
  website_url: z.lazy(() => SortOrderSchema).optional(),
  seller_logo_id: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const ProjectMinOrderByAggregateInputSchema: z.ZodType<Prisma.ProjectMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  user_id: z.lazy(() => SortOrderSchema).optional(),
  state: z.lazy(() => SortOrderSchema).optional(),
  website_url: z.lazy(() => SortOrderSchema).optional(),
  seller_logo_id: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const ProjectSumOrderByAggregateInputSchema: z.ZodType<Prisma.ProjectSumOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const EnumProjectStateWithAggregatesFilterSchema: z.ZodType<Prisma.EnumProjectStateWithAggregatesFilter> = z.object({
  equals: z.lazy(() => ProjectStateSchema).optional(),
  in: z.lazy(() => ProjectStateSchema).array().optional(),
  notIn: z.lazy(() => ProjectStateSchema).array().optional(),
  not: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => NestedEnumProjectStateWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedEnumProjectStateFilterSchema).optional(),
  _max: z.lazy(() => NestedEnumProjectStateFilterSchema).optional()
}).strict();

export const StringNullableWithAggregatesFilterSchema: z.ZodType<Prisma.StringNullableWithAggregatesFilter> = z.object({
  equals: z.string().optional().nullable(),
  in: z.string().array().optional().nullable(),
  notIn: z.string().array().optional().nullable(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  contains: z.string().optional(),
  startsWith: z.string().optional(),
  endsWith: z.string().optional(),
  mode: z.lazy(() => QueryModeSchema).optional(),
  not: z.union([ z.string(),z.lazy(() => NestedStringNullableWithAggregatesFilterSchema) ]).optional().nullable(),
  _count: z.lazy(() => NestedIntNullableFilterSchema).optional(),
  _min: z.lazy(() => NestedStringNullableFilterSchema).optional(),
  _max: z.lazy(() => NestedStringNullableFilterSchema).optional()
}).strict();

export const FolderNullableRelationFilterSchema: z.ZodType<Prisma.FolderNullableRelationFilter> = z.object({
  is: z.lazy(() => FolderWhereInputSchema).optional().nullable(),
  isNot: z.lazy(() => FolderWhereInputSchema).optional().nullable()
}).strict();

export const FolderProject_idParent_idNameCompoundUniqueInputSchema: z.ZodType<Prisma.FolderProject_idParent_idNameCompoundUniqueInput> = z.object({
  project_id: z.number(),
  parent_id: z.number(),
  name: z.string()
}).strict();

export const FolderCountOrderByAggregateInputSchema: z.ZodType<Prisma.FolderCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  parent_id: z.lazy(() => SortOrderSchema).optional(),
  sharepoint_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const FolderAvgOrderByAggregateInputSchema: z.ZodType<Prisma.FolderAvgOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  parent_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const FolderMaxOrderByAggregateInputSchema: z.ZodType<Prisma.FolderMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  parent_id: z.lazy(() => SortOrderSchema).optional(),
  sharepoint_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const FolderMinOrderByAggregateInputSchema: z.ZodType<Prisma.FolderMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  parent_id: z.lazy(() => SortOrderSchema).optional(),
  sharepoint_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const FolderSumOrderByAggregateInputSchema: z.ZodType<Prisma.FolderSumOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  parent_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const UuidNullableFilterSchema: z.ZodType<Prisma.UuidNullableFilter> = z.object({
  equals: z.string().optional().nullable(),
  in: z.string().array().optional().nullable(),
  notIn: z.string().array().optional().nullable(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  mode: z.lazy(() => QueryModeSchema).optional(),
  not: z.union([ z.string(),z.lazy(() => NestedUuidNullableFilterSchema) ]).optional().nullable(),
}).strict();

export const FolderRelationFilterSchema: z.ZodType<Prisma.FolderRelationFilter> = z.object({
  is: z.lazy(() => FolderWhereInputSchema).optional(),
  isNot: z.lazy(() => FolderWhereInputSchema).optional()
}).strict();

export const ImageListRelationFilterSchema: z.ZodType<Prisma.ImageListRelationFilter> = z.object({
  every: z.lazy(() => ImageWhereInputSchema).optional(),
  some: z.lazy(() => ImageWhereInputSchema).optional(),
  none: z.lazy(() => ImageWhereInputSchema).optional()
}).strict();

export const ImageOrderByRelationAggregateInputSchema: z.ZodType<Prisma.ImageOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const FileFolder_idNameCompoundUniqueInputSchema: z.ZodType<Prisma.FileFolder_idNameCompoundUniqueInput> = z.object({
  folder_id: z.number(),
  name: z.string()
}).strict();

export const FileCountOrderByAggregateInputSchema: z.ZodType<Prisma.FileCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  mime_type: z.lazy(() => SortOrderSchema).optional(),
  size_bytes: z.lazy(() => SortOrderSchema).optional(),
  sharepoint_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  folder_id: z.lazy(() => SortOrderSchema).optional(),
  source_file_id: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const FileAvgOrderByAggregateInputSchema: z.ZodType<Prisma.FileAvgOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  size_bytes: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  folder_id: z.lazy(() => SortOrderSchema).optional(),
  source_file_id: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const FileMaxOrderByAggregateInputSchema: z.ZodType<Prisma.FileMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  mime_type: z.lazy(() => SortOrderSchema).optional(),
  size_bytes: z.lazy(() => SortOrderSchema).optional(),
  sharepoint_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  folder_id: z.lazy(() => SortOrderSchema).optional(),
  source_file_id: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const FileMinOrderByAggregateInputSchema: z.ZodType<Prisma.FileMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  mime_type: z.lazy(() => SortOrderSchema).optional(),
  size_bytes: z.lazy(() => SortOrderSchema).optional(),
  sharepoint_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  folder_id: z.lazy(() => SortOrderSchema).optional(),
  source_file_id: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const FileSumOrderByAggregateInputSchema: z.ZodType<Prisma.FileSumOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  size_bytes: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  folder_id: z.lazy(() => SortOrderSchema).optional(),
  source_file_id: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const UuidNullableWithAggregatesFilterSchema: z.ZodType<Prisma.UuidNullableWithAggregatesFilter> = z.object({
  equals: z.string().optional().nullable(),
  in: z.string().array().optional().nullable(),
  notIn: z.string().array().optional().nullable(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  mode: z.lazy(() => QueryModeSchema).optional(),
  not: z.union([ z.string(),z.lazy(() => NestedUuidNullableWithAggregatesFilterSchema) ]).optional().nullable(),
  _count: z.lazy(() => NestedIntNullableFilterSchema).optional(),
  _min: z.lazy(() => NestedStringNullableFilterSchema).optional(),
  _max: z.lazy(() => NestedStringNullableFilterSchema).optional()
}).strict();

export const JsonFilterSchema: z.ZodType<Prisma.JsonFilter> = z.object({
  equals: InputJsonValueSchema.optional(),
  path: z.string().array().optional(),
  string_contains: z.string().optional(),
  string_starts_with: z.string().optional(),
  string_ends_with: z.string().optional(),
  array_contains: InputJsonValueSchema.optional().nullable(),
  array_starts_with: InputJsonValueSchema.optional().nullable(),
  array_ends_with: InputJsonValueSchema.optional().nullable(),
  lt: InputJsonValueSchema.optional(),
  lte: InputJsonValueSchema.optional(),
  gt: InputJsonValueSchema.optional(),
  gte: InputJsonValueSchema.optional(),
  not: InputJsonValueSchema.optional()
}).strict();

export const LogEventCountOrderByAggregateInputSchema: z.ZodType<Prisma.LogEventCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  event_type: z.lazy(() => SortOrderSchema).optional(),
  message: z.lazy(() => SortOrderSchema).optional(),
  data: z.lazy(() => SortOrderSchema).optional(),
  user_id: z.lazy(() => SortOrderSchema).optional(),
  event_time: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const LogEventMaxOrderByAggregateInputSchema: z.ZodType<Prisma.LogEventMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  event_type: z.lazy(() => SortOrderSchema).optional(),
  message: z.lazy(() => SortOrderSchema).optional(),
  user_id: z.lazy(() => SortOrderSchema).optional(),
  event_time: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const LogEventMinOrderByAggregateInputSchema: z.ZodType<Prisma.LogEventMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  event_type: z.lazy(() => SortOrderSchema).optional(),
  message: z.lazy(() => SortOrderSchema).optional(),
  user_id: z.lazy(() => SortOrderSchema).optional(),
  event_time: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const JsonWithAggregatesFilterSchema: z.ZodType<Prisma.JsonWithAggregatesFilter> = z.object({
  equals: InputJsonValueSchema.optional(),
  path: z.string().array().optional(),
  string_contains: z.string().optional(),
  string_starts_with: z.string().optional(),
  string_ends_with: z.string().optional(),
  array_contains: InputJsonValueSchema.optional().nullable(),
  array_starts_with: InputJsonValueSchema.optional().nullable(),
  array_ends_with: InputJsonValueSchema.optional().nullable(),
  lt: InputJsonValueSchema.optional(),
  lte: InputJsonValueSchema.optional(),
  gt: InputJsonValueSchema.optional(),
  gte: InputJsonValueSchema.optional(),
  not: InputJsonValueSchema.optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedJsonFilterSchema).optional(),
  _max: z.lazy(() => NestedJsonFilterSchema).optional()
}).strict();

export const AccountProviderProviderAccountIdCompoundUniqueInputSchema: z.ZodType<Prisma.AccountProviderProviderAccountIdCompoundUniqueInput> = z.object({
  provider: z.string(),
  providerAccountId: z.string()
}).strict();

export const AccountCountOrderByAggregateInputSchema: z.ZodType<Prisma.AccountCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  userId: z.lazy(() => SortOrderSchema).optional(),
  type: z.lazy(() => SortOrderSchema).optional(),
  provider: z.lazy(() => SortOrderSchema).optional(),
  providerAccountId: z.lazy(() => SortOrderSchema).optional(),
  refresh_token: z.lazy(() => SortOrderSchema).optional(),
  access_token: z.lazy(() => SortOrderSchema).optional(),
  expires_at: z.lazy(() => SortOrderSchema).optional(),
  token_type: z.lazy(() => SortOrderSchema).optional(),
  scope: z.lazy(() => SortOrderSchema).optional(),
  id_token: z.lazy(() => SortOrderSchema).optional(),
  session_state: z.lazy(() => SortOrderSchema).optional(),
  refresh_token_expires_in: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AccountAvgOrderByAggregateInputSchema: z.ZodType<Prisma.AccountAvgOrderByAggregateInput> = z.object({
  expires_at: z.lazy(() => SortOrderSchema).optional(),
  refresh_token_expires_in: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AccountMaxOrderByAggregateInputSchema: z.ZodType<Prisma.AccountMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  userId: z.lazy(() => SortOrderSchema).optional(),
  type: z.lazy(() => SortOrderSchema).optional(),
  provider: z.lazy(() => SortOrderSchema).optional(),
  providerAccountId: z.lazy(() => SortOrderSchema).optional(),
  refresh_token: z.lazy(() => SortOrderSchema).optional(),
  access_token: z.lazy(() => SortOrderSchema).optional(),
  expires_at: z.lazy(() => SortOrderSchema).optional(),
  token_type: z.lazy(() => SortOrderSchema).optional(),
  scope: z.lazy(() => SortOrderSchema).optional(),
  id_token: z.lazy(() => SortOrderSchema).optional(),
  session_state: z.lazy(() => SortOrderSchema).optional(),
  refresh_token_expires_in: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AccountMinOrderByAggregateInputSchema: z.ZodType<Prisma.AccountMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  userId: z.lazy(() => SortOrderSchema).optional(),
  type: z.lazy(() => SortOrderSchema).optional(),
  provider: z.lazy(() => SortOrderSchema).optional(),
  providerAccountId: z.lazy(() => SortOrderSchema).optional(),
  refresh_token: z.lazy(() => SortOrderSchema).optional(),
  access_token: z.lazy(() => SortOrderSchema).optional(),
  expires_at: z.lazy(() => SortOrderSchema).optional(),
  token_type: z.lazy(() => SortOrderSchema).optional(),
  scope: z.lazy(() => SortOrderSchema).optional(),
  id_token: z.lazy(() => SortOrderSchema).optional(),
  session_state: z.lazy(() => SortOrderSchema).optional(),
  refresh_token_expires_in: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AccountSumOrderByAggregateInputSchema: z.ZodType<Prisma.AccountSumOrderByAggregateInput> = z.object({
  expires_at: z.lazy(() => SortOrderSchema).optional(),
  refresh_token_expires_in: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const SessionCountOrderByAggregateInputSchema: z.ZodType<Prisma.SessionCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  sessionToken: z.lazy(() => SortOrderSchema).optional(),
  userId: z.lazy(() => SortOrderSchema).optional(),
  expires: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const SessionMaxOrderByAggregateInputSchema: z.ZodType<Prisma.SessionMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  sessionToken: z.lazy(() => SortOrderSchema).optional(),
  userId: z.lazy(() => SortOrderSchema).optional(),
  expires: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const SessionMinOrderByAggregateInputSchema: z.ZodType<Prisma.SessionMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  sessionToken: z.lazy(() => SortOrderSchema).optional(),
  userId: z.lazy(() => SortOrderSchema).optional(),
  expires: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const DateTimeNullableFilterSchema: z.ZodType<Prisma.DateTimeNullableFilter> = z.object({
  equals: z.coerce.date().optional().nullable(),
  in: z.coerce.date().array().optional().nullable(),
  notIn: z.coerce.date().array().optional().nullable(),
  lt: z.coerce.date().optional(),
  lte: z.coerce.date().optional(),
  gt: z.coerce.date().optional(),
  gte: z.coerce.date().optional(),
  not: z.union([ z.coerce.date(),z.lazy(() => NestedDateTimeNullableFilterSchema) ]).optional().nullable(),
}).strict();

export const AccountListRelationFilterSchema: z.ZodType<Prisma.AccountListRelationFilter> = z.object({
  every: z.lazy(() => AccountWhereInputSchema).optional(),
  some: z.lazy(() => AccountWhereInputSchema).optional(),
  none: z.lazy(() => AccountWhereInputSchema).optional()
}).strict();

export const SessionListRelationFilterSchema: z.ZodType<Prisma.SessionListRelationFilter> = z.object({
  every: z.lazy(() => SessionWhereInputSchema).optional(),
  some: z.lazy(() => SessionWhereInputSchema).optional(),
  none: z.lazy(() => SessionWhereInputSchema).optional()
}).strict();

export const ProjectListRelationFilterSchema: z.ZodType<Prisma.ProjectListRelationFilter> = z.object({
  every: z.lazy(() => ProjectWhereInputSchema).optional(),
  some: z.lazy(() => ProjectWhereInputSchema).optional(),
  none: z.lazy(() => ProjectWhereInputSchema).optional()
}).strict();

export const CheckoutSessionListRelationFilterSchema: z.ZodType<Prisma.CheckoutSessionListRelationFilter> = z.object({
  every: z.lazy(() => CheckoutSessionWhereInputSchema).optional(),
  some: z.lazy(() => CheckoutSessionWhereInputSchema).optional(),
  none: z.lazy(() => CheckoutSessionWhereInputSchema).optional()
}).strict();

export const AccountOrderByRelationAggregateInputSchema: z.ZodType<Prisma.AccountOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const SessionOrderByRelationAggregateInputSchema: z.ZodType<Prisma.SessionOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const ProjectOrderByRelationAggregateInputSchema: z.ZodType<Prisma.ProjectOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const CheckoutSessionOrderByRelationAggregateInputSchema: z.ZodType<Prisma.CheckoutSessionOrderByRelationAggregateInput> = z.object({
  _count: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const UserCountOrderByAggregateInputSchema: z.ZodType<Prisma.UserCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  email: z.lazy(() => SortOrderSchema).optional(),
  emailVerified: z.lazy(() => SortOrderSchema).optional(),
  image: z.lazy(() => SortOrderSchema).optional(),
  credits: z.lazy(() => SortOrderSchema).optional(),
  phone_number: z.lazy(() => SortOrderSchema).optional(),
  office_address: z.lazy(() => SortOrderSchema).optional(),
  office_city: z.lazy(() => SortOrderSchema).optional(),
  office_state: z.lazy(() => SortOrderSchema).optional(),
  office_zip: z.lazy(() => SortOrderSchema).optional(),
  business_website: z.lazy(() => SortOrderSchema).optional(),
  cim_cover_email: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const UserAvgOrderByAggregateInputSchema: z.ZodType<Prisma.UserAvgOrderByAggregateInput> = z.object({
  credits: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const UserMaxOrderByAggregateInputSchema: z.ZodType<Prisma.UserMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  email: z.lazy(() => SortOrderSchema).optional(),
  emailVerified: z.lazy(() => SortOrderSchema).optional(),
  image: z.lazy(() => SortOrderSchema).optional(),
  credits: z.lazy(() => SortOrderSchema).optional(),
  phone_number: z.lazy(() => SortOrderSchema).optional(),
  office_address: z.lazy(() => SortOrderSchema).optional(),
  office_city: z.lazy(() => SortOrderSchema).optional(),
  office_state: z.lazy(() => SortOrderSchema).optional(),
  office_zip: z.lazy(() => SortOrderSchema).optional(),
  business_website: z.lazy(() => SortOrderSchema).optional(),
  cim_cover_email: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const UserMinOrderByAggregateInputSchema: z.ZodType<Prisma.UserMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  name: z.lazy(() => SortOrderSchema).optional(),
  email: z.lazy(() => SortOrderSchema).optional(),
  emailVerified: z.lazy(() => SortOrderSchema).optional(),
  image: z.lazy(() => SortOrderSchema).optional(),
  credits: z.lazy(() => SortOrderSchema).optional(),
  phone_number: z.lazy(() => SortOrderSchema).optional(),
  office_address: z.lazy(() => SortOrderSchema).optional(),
  office_city: z.lazy(() => SortOrderSchema).optional(),
  office_state: z.lazy(() => SortOrderSchema).optional(),
  office_zip: z.lazy(() => SortOrderSchema).optional(),
  business_website: z.lazy(() => SortOrderSchema).optional(),
  cim_cover_email: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const UserSumOrderByAggregateInputSchema: z.ZodType<Prisma.UserSumOrderByAggregateInput> = z.object({
  credits: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const DateTimeNullableWithAggregatesFilterSchema: z.ZodType<Prisma.DateTimeNullableWithAggregatesFilter> = z.object({
  equals: z.coerce.date().optional().nullable(),
  in: z.coerce.date().array().optional().nullable(),
  notIn: z.coerce.date().array().optional().nullable(),
  lt: z.coerce.date().optional(),
  lte: z.coerce.date().optional(),
  gt: z.coerce.date().optional(),
  gte: z.coerce.date().optional(),
  not: z.union([ z.coerce.date(),z.lazy(() => NestedDateTimeNullableWithAggregatesFilterSchema) ]).optional().nullable(),
  _count: z.lazy(() => NestedIntNullableFilterSchema).optional(),
  _min: z.lazy(() => NestedDateTimeNullableFilterSchema).optional(),
  _max: z.lazy(() => NestedDateTimeNullableFilterSchema).optional()
}).strict();

export const VerificationTokenIdentifierTokenCompoundUniqueInputSchema: z.ZodType<Prisma.VerificationTokenIdentifierTokenCompoundUniqueInput> = z.object({
  identifier: z.string(),
  token: z.string()
}).strict();

export const VerificationTokenCountOrderByAggregateInputSchema: z.ZodType<Prisma.VerificationTokenCountOrderByAggregateInput> = z.object({
  identifier: z.lazy(() => SortOrderSchema).optional(),
  token: z.lazy(() => SortOrderSchema).optional(),
  expires: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const VerificationTokenMaxOrderByAggregateInputSchema: z.ZodType<Prisma.VerificationTokenMaxOrderByAggregateInput> = z.object({
  identifier: z.lazy(() => SortOrderSchema).optional(),
  token: z.lazy(() => SortOrderSchema).optional(),
  expires: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const VerificationTokenMinOrderByAggregateInputSchema: z.ZodType<Prisma.VerificationTokenMinOrderByAggregateInput> = z.object({
  identifier: z.lazy(() => SortOrderSchema).optional(),
  token: z.lazy(() => SortOrderSchema).optional(),
  expires: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const BoolFilterSchema: z.ZodType<Prisma.BoolFilter> = z.object({
  equals: z.boolean().optional(),
  not: z.union([ z.boolean(),z.lazy(() => NestedBoolFilterSchema) ]).optional(),
}).strict();

export const CheckoutSessionCountOrderByAggregateInputSchema: z.ZodType<Prisma.CheckoutSessionCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  stripe_session_id: z.lazy(() => SortOrderSchema).optional(),
  user_id: z.lazy(() => SortOrderSchema).optional(),
  credited: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const CheckoutSessionMaxOrderByAggregateInputSchema: z.ZodType<Prisma.CheckoutSessionMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  stripe_session_id: z.lazy(() => SortOrderSchema).optional(),
  user_id: z.lazy(() => SortOrderSchema).optional(),
  credited: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const CheckoutSessionMinOrderByAggregateInputSchema: z.ZodType<Prisma.CheckoutSessionMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  stripe_session_id: z.lazy(() => SortOrderSchema).optional(),
  user_id: z.lazy(() => SortOrderSchema).optional(),
  credited: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const BoolWithAggregatesFilterSchema: z.ZodType<Prisma.BoolWithAggregatesFilter> = z.object({
  equals: z.boolean().optional(),
  not: z.union([ z.boolean(),z.lazy(() => NestedBoolWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedBoolFilterSchema).optional(),
  _max: z.lazy(() => NestedBoolFilterSchema).optional()
}).strict();

export const EnumDocumentTypeNullableFilterSchema: z.ZodType<Prisma.EnumDocumentTypeNullableFilter> = z.object({
  equals: z.lazy(() => DocumentTypeSchema).optional().nullable(),
  in: z.lazy(() => DocumentTypeSchema).array().optional().nullable(),
  notIn: z.lazy(() => DocumentTypeSchema).array().optional().nullable(),
  not: z.union([ z.lazy(() => DocumentTypeSchema),z.lazy(() => NestedEnumDocumentTypeNullableFilterSchema) ]).optional().nullable(),
}).strict();

export const DocumentTextCountOrderByAggregateInputSchema: z.ZodType<Prisma.DocumentTextCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  type: z.lazy(() => SortOrderSchema).optional(),
  page_number: z.lazy(() => SortOrderSchema).optional(),
  file_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  text: z.lazy(() => SortOrderSchema).optional(),
  data: z.lazy(() => SortOrderSchema).optional(),
  table_start_page_number: z.lazy(() => SortOrderSchema).optional(),
  document_type: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const DocumentTextAvgOrderByAggregateInputSchema: z.ZodType<Prisma.DocumentTextAvgOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  page_number: z.lazy(() => SortOrderSchema).optional(),
  file_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  table_start_page_number: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const DocumentTextMaxOrderByAggregateInputSchema: z.ZodType<Prisma.DocumentTextMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  type: z.lazy(() => SortOrderSchema).optional(),
  page_number: z.lazy(() => SortOrderSchema).optional(),
  file_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  text: z.lazy(() => SortOrderSchema).optional(),
  table_start_page_number: z.lazy(() => SortOrderSchema).optional(),
  document_type: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const DocumentTextMinOrderByAggregateInputSchema: z.ZodType<Prisma.DocumentTextMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  type: z.lazy(() => SortOrderSchema).optional(),
  page_number: z.lazy(() => SortOrderSchema).optional(),
  file_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  text: z.lazy(() => SortOrderSchema).optional(),
  table_start_page_number: z.lazy(() => SortOrderSchema).optional(),
  document_type: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const DocumentTextSumOrderByAggregateInputSchema: z.ZodType<Prisma.DocumentTextSumOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  page_number: z.lazy(() => SortOrderSchema).optional(),
  file_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  table_start_page_number: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const EnumDocumentTypeNullableWithAggregatesFilterSchema: z.ZodType<Prisma.EnumDocumentTypeNullableWithAggregatesFilter> = z.object({
  equals: z.lazy(() => DocumentTypeSchema).optional().nullable(),
  in: z.lazy(() => DocumentTypeSchema).array().optional().nullable(),
  notIn: z.lazy(() => DocumentTypeSchema).array().optional().nullable(),
  not: z.union([ z.lazy(() => DocumentTypeSchema),z.lazy(() => NestedEnumDocumentTypeNullableWithAggregatesFilterSchema) ]).optional().nullable(),
  _count: z.lazy(() => NestedIntNullableFilterSchema).optional(),
  _min: z.lazy(() => NestedEnumDocumentTypeNullableFilterSchema).optional(),
  _max: z.lazy(() => NestedEnumDocumentTypeNullableFilterSchema).optional()
}).strict();

export const MetaDataProject_idKeyCompoundUniqueInputSchema: z.ZodType<Prisma.MetaDataProject_idKeyCompoundUniqueInput> = z.object({
  project_id: z.number(),
  key: z.string()
}).strict();

export const MetaDataCountOrderByAggregateInputSchema: z.ZodType<Prisma.MetaDataCountOrderByAggregateInput> = z.object({
  project_id: z.lazy(() => SortOrderSchema).optional(),
  key: z.lazy(() => SortOrderSchema).optional(),
  value: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const MetaDataAvgOrderByAggregateInputSchema: z.ZodType<Prisma.MetaDataAvgOrderByAggregateInput> = z.object({
  project_id: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const MetaDataMaxOrderByAggregateInputSchema: z.ZodType<Prisma.MetaDataMaxOrderByAggregateInput> = z.object({
  project_id: z.lazy(() => SortOrderSchema).optional(),
  key: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const MetaDataMinOrderByAggregateInputSchema: z.ZodType<Prisma.MetaDataMinOrderByAggregateInput> = z.object({
  project_id: z.lazy(() => SortOrderSchema).optional(),
  key: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const MetaDataSumOrderByAggregateInputSchema: z.ZodType<Prisma.MetaDataSumOrderByAggregateInput> = z.object({
  project_id: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const UserSettingUser_idKeyCompoundUniqueInputSchema: z.ZodType<Prisma.UserSettingUser_idKeyCompoundUniqueInput> = z.object({
  user_id: z.string(),
  key: z.string()
}).strict();

export const UserSettingCountOrderByAggregateInputSchema: z.ZodType<Prisma.UserSettingCountOrderByAggregateInput> = z.object({
  user_id: z.lazy(() => SortOrderSchema).optional(),
  key: z.lazy(() => SortOrderSchema).optional(),
  value: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const UserSettingMaxOrderByAggregateInputSchema: z.ZodType<Prisma.UserSettingMaxOrderByAggregateInput> = z.object({
  user_id: z.lazy(() => SortOrderSchema).optional(),
  key: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const UserSettingMinOrderByAggregateInputSchema: z.ZodType<Prisma.UserSettingMinOrderByAggregateInput> = z.object({
  user_id: z.lazy(() => SortOrderSchema).optional(),
  key: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const JsonNullableListFilterSchema: z.ZodType<Prisma.JsonNullableListFilter> = z.object({
  equals: InputJsonValueSchema.array().optional().nullable(),
  has: InputJsonValueSchema.optional().nullable(),
  hasEvery: InputJsonValueSchema.array().optional(),
  hasSome: InputJsonValueSchema.array().optional(),
  isEmpty: z.boolean().optional()
}).strict();

export const JsonNullableFilterSchema: z.ZodType<Prisma.JsonNullableFilter> = z.object({
  equals: InputJsonValueSchema.optional(),
  path: z.string().array().optional(),
  string_contains: z.string().optional(),
  string_starts_with: z.string().optional(),
  string_ends_with: z.string().optional(),
  array_contains: InputJsonValueSchema.optional().nullable(),
  array_starts_with: InputJsonValueSchema.optional().nullable(),
  array_ends_with: InputJsonValueSchema.optional().nullable(),
  lt: InputJsonValueSchema.optional(),
  lte: InputJsonValueSchema.optional(),
  gt: InputJsonValueSchema.optional(),
  gte: InputJsonValueSchema.optional(),
  not: InputJsonValueSchema.optional()
}).strict();

export const GenDocSectionCountOrderByAggregateInputSchema: z.ZodType<Prisma.GenDocSectionCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  sort_order: z.lazy(() => SortOrderSchema).optional(),
  title: z.lazy(() => SortOrderSchema).optional(),
  narrative: z.lazy(() => SortOrderSchema).optional(),
  sources: z.lazy(() => SortOrderSchema).optional(),
  charts: z.lazy(() => SortOrderSchema).optional(),
  markdown_content: z.lazy(() => SortOrderSchema).optional(),
  structured_content: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const GenDocSectionAvgOrderByAggregateInputSchema: z.ZodType<Prisma.GenDocSectionAvgOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  sort_order: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const GenDocSectionMaxOrderByAggregateInputSchema: z.ZodType<Prisma.GenDocSectionMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  sort_order: z.lazy(() => SortOrderSchema).optional(),
  title: z.lazy(() => SortOrderSchema).optional(),
  narrative: z.lazy(() => SortOrderSchema).optional(),
  markdown_content: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const GenDocSectionMinOrderByAggregateInputSchema: z.ZodType<Prisma.GenDocSectionMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  sort_order: z.lazy(() => SortOrderSchema).optional(),
  title: z.lazy(() => SortOrderSchema).optional(),
  narrative: z.lazy(() => SortOrderSchema).optional(),
  markdown_content: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const GenDocSectionSumOrderByAggregateInputSchema: z.ZodType<Prisma.GenDocSectionSumOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  sort_order: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const JsonNullableWithAggregatesFilterSchema: z.ZodType<Prisma.JsonNullableWithAggregatesFilter> = z.object({
  equals: InputJsonValueSchema.optional(),
  path: z.string().array().optional(),
  string_contains: z.string().optional(),
  string_starts_with: z.string().optional(),
  string_ends_with: z.string().optional(),
  array_contains: InputJsonValueSchema.optional().nullable(),
  array_starts_with: InputJsonValueSchema.optional().nullable(),
  array_ends_with: InputJsonValueSchema.optional().nullable(),
  lt: InputJsonValueSchema.optional(),
  lte: InputJsonValueSchema.optional(),
  gt: InputJsonValueSchema.optional(),
  gte: InputJsonValueSchema.optional(),
  not: InputJsonValueSchema.optional(),
  _count: z.lazy(() => NestedIntNullableFilterSchema).optional(),
  _min: z.lazy(() => NestedJsonNullableFilterSchema).optional(),
  _max: z.lazy(() => NestedJsonNullableFilterSchema).optional()
}).strict();

export const UuidFilterSchema: z.ZodType<Prisma.UuidFilter> = z.object({
  equals: z.string().optional(),
  in: z.string().array().optional(),
  notIn: z.string().array().optional(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  mode: z.lazy(() => QueryModeSchema).optional(),
  not: z.union([ z.string(),z.lazy(() => NestedUuidFilterSchema) ]).optional(),
}).strict();

export const AICallCountOrderByAggregateInputSchema: z.ZodType<Prisma.AICallCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.lazy(() => SortOrderSchema).optional(),
  version: z.lazy(() => SortOrderSchema).optional(),
  purpose: z.lazy(() => SortOrderSchema).optional(),
  prompt: z.lazy(() => SortOrderSchema).optional(),
  response: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  user_id: z.lazy(() => SortOrderSchema).optional(),
  duration_ms: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AICallAvgOrderByAggregateInputSchema: z.ZodType<Prisma.AICallAvgOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  version: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  duration_ms: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AICallMaxOrderByAggregateInputSchema: z.ZodType<Prisma.AICallMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.lazy(() => SortOrderSchema).optional(),
  version: z.lazy(() => SortOrderSchema).optional(),
  purpose: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  user_id: z.lazy(() => SortOrderSchema).optional(),
  duration_ms: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AICallMinOrderByAggregateInputSchema: z.ZodType<Prisma.AICallMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.lazy(() => SortOrderSchema).optional(),
  version: z.lazy(() => SortOrderSchema).optional(),
  purpose: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  user_id: z.lazy(() => SortOrderSchema).optional(),
  duration_ms: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AICallSumOrderByAggregateInputSchema: z.ZodType<Prisma.AICallSumOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  version: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  duration_ms: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const UuidWithAggregatesFilterSchema: z.ZodType<Prisma.UuidWithAggregatesFilter> = z.object({
  equals: z.string().optional(),
  in: z.string().array().optional(),
  notIn: z.string().array().optional(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  mode: z.lazy(() => QueryModeSchema).optional(),
  not: z.union([ z.string(),z.lazy(() => NestedUuidWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedStringFilterSchema).optional(),
  _max: z.lazy(() => NestedStringFilterSchema).optional()
}).strict();

export const FloatFilterSchema: z.ZodType<Prisma.FloatFilter> = z.object({
  equals: z.number().optional(),
  in: z.number().array().optional(),
  notIn: z.number().array().optional(),
  lt: z.number().optional(),
  lte: z.number().optional(),
  gt: z.number().optional(),
  gte: z.number().optional(),
  not: z.union([ z.number(),z.lazy(() => NestedFloatFilterSchema) ]).optional(),
}).strict();

export const AnswerCountOrderByAggregateInputSchema: z.ZodType<Prisma.AnswerCountOrderByAggregateInput> = z.object({
  answer_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  question_key: z.lazy(() => SortOrderSchema).optional(),
  section: z.lazy(() => SortOrderSchema).optional(),
  rephrased_question: z.lazy(() => SortOrderSchema).optional(),
  answer_type: z.lazy(() => SortOrderSchema).optional(),
  distance_to_original_question: z.lazy(() => SortOrderSchema).optional(),
  value: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AnswerAvgOrderByAggregateInputSchema: z.ZodType<Prisma.AnswerAvgOrderByAggregateInput> = z.object({
  answer_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  distance_to_original_question: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AnswerMaxOrderByAggregateInputSchema: z.ZodType<Prisma.AnswerMaxOrderByAggregateInput> = z.object({
  answer_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  question_key: z.lazy(() => SortOrderSchema).optional(),
  section: z.lazy(() => SortOrderSchema).optional(),
  rephrased_question: z.lazy(() => SortOrderSchema).optional(),
  answer_type: z.lazy(() => SortOrderSchema).optional(),
  distance_to_original_question: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AnswerMinOrderByAggregateInputSchema: z.ZodType<Prisma.AnswerMinOrderByAggregateInput> = z.object({
  answer_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  question_key: z.lazy(() => SortOrderSchema).optional(),
  section: z.lazy(() => SortOrderSchema).optional(),
  rephrased_question: z.lazy(() => SortOrderSchema).optional(),
  answer_type: z.lazy(() => SortOrderSchema).optional(),
  distance_to_original_question: z.lazy(() => SortOrderSchema).optional(),
  chain_of_thought_uuid: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const AnswerSumOrderByAggregateInputSchema: z.ZodType<Prisma.AnswerSumOrderByAggregateInput> = z.object({
  answer_id: z.lazy(() => SortOrderSchema).optional(),
  project_id: z.lazy(() => SortOrderSchema).optional(),
  distance_to_original_question: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const FloatWithAggregatesFilterSchema: z.ZodType<Prisma.FloatWithAggregatesFilter> = z.object({
  equals: z.number().optional(),
  in: z.number().array().optional(),
  notIn: z.number().array().optional(),
  lt: z.number().optional(),
  lte: z.number().optional(),
  gt: z.number().optional(),
  gte: z.number().optional(),
  not: z.union([ z.number(),z.lazy(() => NestedFloatWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _avg: z.lazy(() => NestedFloatFilterSchema).optional(),
  _sum: z.lazy(() => NestedFloatFilterSchema).optional(),
  _min: z.lazy(() => NestedFloatFilterSchema).optional(),
  _max: z.lazy(() => NestedFloatFilterSchema).optional()
}).strict();

export const BoolNullableFilterSchema: z.ZodType<Prisma.BoolNullableFilter> = z.object({
  equals: z.boolean().optional().nullable(),
  not: z.union([ z.boolean(),z.lazy(() => NestedBoolNullableFilterSchema) ]).optional().nullable(),
}).strict();

export const EnumImageUploadSourceFilterSchema: z.ZodType<Prisma.EnumImageUploadSourceFilter> = z.object({
  equals: z.lazy(() => ImageUploadSourceSchema).optional(),
  in: z.lazy(() => ImageUploadSourceSchema).array().optional(),
  notIn: z.lazy(() => ImageUploadSourceSchema).array().optional(),
  not: z.union([ z.lazy(() => ImageUploadSourceSchema),z.lazy(() => NestedEnumImageUploadSourceFilterSchema) ]).optional(),
}).strict();

export const ProjectNullableRelationFilterSchema: z.ZodType<Prisma.ProjectNullableRelationFilter> = z.object({
  is: z.lazy(() => ProjectWhereInputSchema).optional().nullable(),
  isNot: z.lazy(() => ProjectWhereInputSchema).optional().nullable()
}).strict();

export const ImageCountOrderByAggregateInputSchema: z.ZodType<Prisma.ImageCountOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  file_id: z.lazy(() => SortOrderSchema).optional(),
  width: z.lazy(() => SortOrderSchema).optional(),
  height: z.lazy(() => SortOrderSchema).optional(),
  is_photo: z.lazy(() => SortOrderSchema).optional(),
  image_category: z.lazy(() => SortOrderSchema).optional(),
  upload_source: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const ImageAvgOrderByAggregateInputSchema: z.ZodType<Prisma.ImageAvgOrderByAggregateInput> = z.object({
  file_id: z.lazy(() => SortOrderSchema).optional(),
  width: z.lazy(() => SortOrderSchema).optional(),
  height: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const ImageMaxOrderByAggregateInputSchema: z.ZodType<Prisma.ImageMaxOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  file_id: z.lazy(() => SortOrderSchema).optional(),
  width: z.lazy(() => SortOrderSchema).optional(),
  height: z.lazy(() => SortOrderSchema).optional(),
  is_photo: z.lazy(() => SortOrderSchema).optional(),
  image_category: z.lazy(() => SortOrderSchema).optional(),
  upload_source: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const ImageMinOrderByAggregateInputSchema: z.ZodType<Prisma.ImageMinOrderByAggregateInput> = z.object({
  id: z.lazy(() => SortOrderSchema).optional(),
  file_id: z.lazy(() => SortOrderSchema).optional(),
  width: z.lazy(() => SortOrderSchema).optional(),
  height: z.lazy(() => SortOrderSchema).optional(),
  is_photo: z.lazy(() => SortOrderSchema).optional(),
  image_category: z.lazy(() => SortOrderSchema).optional(),
  upload_source: z.lazy(() => SortOrderSchema).optional(),
  created_at: z.lazy(() => SortOrderSchema).optional(),
  updated_at: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const ImageSumOrderByAggregateInputSchema: z.ZodType<Prisma.ImageSumOrderByAggregateInput> = z.object({
  file_id: z.lazy(() => SortOrderSchema).optional(),
  width: z.lazy(() => SortOrderSchema).optional(),
  height: z.lazy(() => SortOrderSchema).optional()
}).strict();

export const BoolNullableWithAggregatesFilterSchema: z.ZodType<Prisma.BoolNullableWithAggregatesFilter> = z.object({
  equals: z.boolean().optional().nullable(),
  not: z.union([ z.boolean(),z.lazy(() => NestedBoolNullableWithAggregatesFilterSchema) ]).optional().nullable(),
  _count: z.lazy(() => NestedIntNullableFilterSchema).optional(),
  _min: z.lazy(() => NestedBoolNullableFilterSchema).optional(),
  _max: z.lazy(() => NestedBoolNullableFilterSchema).optional()
}).strict();

export const EnumImageUploadSourceWithAggregatesFilterSchema: z.ZodType<Prisma.EnumImageUploadSourceWithAggregatesFilter> = z.object({
  equals: z.lazy(() => ImageUploadSourceSchema).optional(),
  in: z.lazy(() => ImageUploadSourceSchema).array().optional(),
  notIn: z.lazy(() => ImageUploadSourceSchema).array().optional(),
  not: z.union([ z.lazy(() => ImageUploadSourceSchema),z.lazy(() => NestedEnumImageUploadSourceWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedEnumImageUploadSourceFilterSchema).optional(),
  _max: z.lazy(() => NestedEnumImageUploadSourceFilterSchema).optional()
}).strict();

export const StringFieldUpdateOperationsInputSchema: z.ZodType<Prisma.StringFieldUpdateOperationsInput> = z.object({
  set: z.string().optional()
}).strict();

export const EnumTextChunkTypeFieldUpdateOperationsInputSchema: z.ZodType<Prisma.EnumTextChunkTypeFieldUpdateOperationsInput> = z.object({
  set: z.lazy(() => TextChunkTypeSchema).optional()
}).strict();

export const DateTimeFieldUpdateOperationsInputSchema: z.ZodType<Prisma.DateTimeFieldUpdateOperationsInput> = z.object({
  set: z.coerce.date().optional()
}).strict();

export const DocumentTextUpdateOneWithoutChunksNestedInputSchema: z.ZodType<Prisma.DocumentTextUpdateOneWithoutChunksNestedInput> = z.object({
  create: z.union([ z.lazy(() => DocumentTextCreateWithoutChunksInputSchema),z.lazy(() => DocumentTextUncheckedCreateWithoutChunksInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => DocumentTextCreateOrConnectWithoutChunksInputSchema).optional(),
  upsert: z.lazy(() => DocumentTextUpsertWithoutChunksInputSchema).optional(),
  disconnect: z.union([ z.boolean(),z.lazy(() => DocumentTextWhereInputSchema) ]).optional(),
  delete: z.union([ z.boolean(),z.lazy(() => DocumentTextWhereInputSchema) ]).optional(),
  connect: z.lazy(() => DocumentTextWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => DocumentTextUpdateToOneWithWhereWithoutChunksInputSchema),z.lazy(() => DocumentTextUpdateWithoutChunksInputSchema),z.lazy(() => DocumentTextUncheckedUpdateWithoutChunksInputSchema) ]).optional(),
}).strict();

export const FileUpdateOneRequiredWithoutChunksNestedInputSchema: z.ZodType<Prisma.FileUpdateOneRequiredWithoutChunksNestedInput> = z.object({
  create: z.union([ z.lazy(() => FileCreateWithoutChunksInputSchema),z.lazy(() => FileUncheckedCreateWithoutChunksInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => FileCreateOrConnectWithoutChunksInputSchema).optional(),
  upsert: z.lazy(() => FileUpsertWithoutChunksInputSchema).optional(),
  connect: z.lazy(() => FileWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => FileUpdateToOneWithWhereWithoutChunksInputSchema),z.lazy(() => FileUpdateWithoutChunksInputSchema),z.lazy(() => FileUncheckedUpdateWithoutChunksInputSchema) ]).optional(),
}).strict();

export const ProjectUpdateOneRequiredWithoutText_chunkNestedInputSchema: z.ZodType<Prisma.ProjectUpdateOneRequiredWithoutText_chunkNestedInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutText_chunkInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutText_chunkInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ProjectCreateOrConnectWithoutText_chunkInputSchema).optional(),
  upsert: z.lazy(() => ProjectUpsertWithoutText_chunkInputSchema).optional(),
  connect: z.lazy(() => ProjectWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => ProjectUpdateToOneWithWhereWithoutText_chunkInputSchema),z.lazy(() => ProjectUpdateWithoutText_chunkInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutText_chunkInputSchema) ]).optional(),
}).strict();

export const IntFieldUpdateOperationsInputSchema: z.ZodType<Prisma.IntFieldUpdateOperationsInput> = z.object({
  set: z.number().optional(),
  increment: z.number().optional(),
  decrement: z.number().optional(),
  multiply: z.number().optional(),
  divide: z.number().optional()
}).strict();

export const NullableIntFieldUpdateOperationsInputSchema: z.ZodType<Prisma.NullableIntFieldUpdateOperationsInput> = z.object({
  set: z.number().optional().nullable(),
  increment: z.number().optional(),
  decrement: z.number().optional(),
  multiply: z.number().optional(),
  divide: z.number().optional()
}).strict();

export const UserCreateNestedOneWithoutProjectsInputSchema: z.ZodType<Prisma.UserCreateNestedOneWithoutProjectsInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutProjectsInputSchema),z.lazy(() => UserUncheckedCreateWithoutProjectsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutProjectsInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional()
}).strict();

export const ImageCreateNestedOneWithoutLogo_for_projectInputSchema: z.ZodType<Prisma.ImageCreateNestedOneWithoutLogo_for_projectInput> = z.object({
  create: z.union([ z.lazy(() => ImageCreateWithoutLogo_for_projectInputSchema),z.lazy(() => ImageUncheckedCreateWithoutLogo_for_projectInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ImageCreateOrConnectWithoutLogo_for_projectInputSchema).optional(),
  connect: z.lazy(() => ImageWhereUniqueInputSchema).optional()
}).strict();

export const TextChunkCreateNestedManyWithoutProjectInputSchema: z.ZodType<Prisma.TextChunkCreateNestedManyWithoutProjectInput> = z.object({
  connect: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const FolderCreateNestedManyWithoutProjectInputSchema: z.ZodType<Prisma.FolderCreateNestedManyWithoutProjectInput> = z.object({
  create: z.union([ z.lazy(() => FolderCreateWithoutProjectInputSchema),z.lazy(() => FolderCreateWithoutProjectInputSchema).array(),z.lazy(() => FolderUncheckedCreateWithoutProjectInputSchema),z.lazy(() => FolderUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => FolderCreateOrConnectWithoutProjectInputSchema),z.lazy(() => FolderCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => FolderCreateManyProjectInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => FolderWhereUniqueInputSchema),z.lazy(() => FolderWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const FileCreateNestedManyWithoutProjectInputSchema: z.ZodType<Prisma.FileCreateNestedManyWithoutProjectInput> = z.object({
  create: z.union([ z.lazy(() => FileCreateWithoutProjectInputSchema),z.lazy(() => FileCreateWithoutProjectInputSchema).array(),z.lazy(() => FileUncheckedCreateWithoutProjectInputSchema),z.lazy(() => FileUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => FileCreateOrConnectWithoutProjectInputSchema),z.lazy(() => FileCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => FileCreateManyProjectInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => FileWhereUniqueInputSchema),z.lazy(() => FileWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const DocumentTextCreateNestedManyWithoutProjectInputSchema: z.ZodType<Prisma.DocumentTextCreateNestedManyWithoutProjectInput> = z.object({
  create: z.union([ z.lazy(() => DocumentTextCreateWithoutProjectInputSchema),z.lazy(() => DocumentTextCreateWithoutProjectInputSchema).array(),z.lazy(() => DocumentTextUncheckedCreateWithoutProjectInputSchema),z.lazy(() => DocumentTextUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => DocumentTextCreateOrConnectWithoutProjectInputSchema),z.lazy(() => DocumentTextCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => DocumentTextCreateManyProjectInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => DocumentTextWhereUniqueInputSchema),z.lazy(() => DocumentTextWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const GenDocSectionCreateNestedManyWithoutProjectInputSchema: z.ZodType<Prisma.GenDocSectionCreateNestedManyWithoutProjectInput> = z.object({
  create: z.union([ z.lazy(() => GenDocSectionCreateWithoutProjectInputSchema),z.lazy(() => GenDocSectionCreateWithoutProjectInputSchema).array(),z.lazy(() => GenDocSectionUncheckedCreateWithoutProjectInputSchema),z.lazy(() => GenDocSectionUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => GenDocSectionCreateOrConnectWithoutProjectInputSchema),z.lazy(() => GenDocSectionCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => GenDocSectionCreateManyProjectInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => GenDocSectionWhereUniqueInputSchema),z.lazy(() => GenDocSectionWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const MetaDataCreateNestedManyWithoutProjectInputSchema: z.ZodType<Prisma.MetaDataCreateNestedManyWithoutProjectInput> = z.object({
  create: z.union([ z.lazy(() => MetaDataCreateWithoutProjectInputSchema),z.lazy(() => MetaDataCreateWithoutProjectInputSchema).array(),z.lazy(() => MetaDataUncheckedCreateWithoutProjectInputSchema),z.lazy(() => MetaDataUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => MetaDataCreateOrConnectWithoutProjectInputSchema),z.lazy(() => MetaDataCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => MetaDataCreateManyProjectInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => MetaDataWhereUniqueInputSchema),z.lazy(() => MetaDataWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const AnswerCreateNestedManyWithoutProjectInputSchema: z.ZodType<Prisma.AnswerCreateNestedManyWithoutProjectInput> = z.object({
  create: z.union([ z.lazy(() => AnswerCreateWithoutProjectInputSchema),z.lazy(() => AnswerCreateWithoutProjectInputSchema).array(),z.lazy(() => AnswerUncheckedCreateWithoutProjectInputSchema),z.lazy(() => AnswerUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => AnswerCreateOrConnectWithoutProjectInputSchema),z.lazy(() => AnswerCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => AnswerCreateManyProjectInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => AnswerWhereUniqueInputSchema),z.lazy(() => AnswerWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const TextChunkUncheckedCreateNestedManyWithoutProjectInputSchema: z.ZodType<Prisma.TextChunkUncheckedCreateNestedManyWithoutProjectInput> = z.object({
  connect: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const FolderUncheckedCreateNestedManyWithoutProjectInputSchema: z.ZodType<Prisma.FolderUncheckedCreateNestedManyWithoutProjectInput> = z.object({
  create: z.union([ z.lazy(() => FolderCreateWithoutProjectInputSchema),z.lazy(() => FolderCreateWithoutProjectInputSchema).array(),z.lazy(() => FolderUncheckedCreateWithoutProjectInputSchema),z.lazy(() => FolderUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => FolderCreateOrConnectWithoutProjectInputSchema),z.lazy(() => FolderCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => FolderCreateManyProjectInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => FolderWhereUniqueInputSchema),z.lazy(() => FolderWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const FileUncheckedCreateNestedManyWithoutProjectInputSchema: z.ZodType<Prisma.FileUncheckedCreateNestedManyWithoutProjectInput> = z.object({
  create: z.union([ z.lazy(() => FileCreateWithoutProjectInputSchema),z.lazy(() => FileCreateWithoutProjectInputSchema).array(),z.lazy(() => FileUncheckedCreateWithoutProjectInputSchema),z.lazy(() => FileUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => FileCreateOrConnectWithoutProjectInputSchema),z.lazy(() => FileCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => FileCreateManyProjectInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => FileWhereUniqueInputSchema),z.lazy(() => FileWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const DocumentTextUncheckedCreateNestedManyWithoutProjectInputSchema: z.ZodType<Prisma.DocumentTextUncheckedCreateNestedManyWithoutProjectInput> = z.object({
  create: z.union([ z.lazy(() => DocumentTextCreateWithoutProjectInputSchema),z.lazy(() => DocumentTextCreateWithoutProjectInputSchema).array(),z.lazy(() => DocumentTextUncheckedCreateWithoutProjectInputSchema),z.lazy(() => DocumentTextUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => DocumentTextCreateOrConnectWithoutProjectInputSchema),z.lazy(() => DocumentTextCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => DocumentTextCreateManyProjectInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => DocumentTextWhereUniqueInputSchema),z.lazy(() => DocumentTextWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const GenDocSectionUncheckedCreateNestedManyWithoutProjectInputSchema: z.ZodType<Prisma.GenDocSectionUncheckedCreateNestedManyWithoutProjectInput> = z.object({
  create: z.union([ z.lazy(() => GenDocSectionCreateWithoutProjectInputSchema),z.lazy(() => GenDocSectionCreateWithoutProjectInputSchema).array(),z.lazy(() => GenDocSectionUncheckedCreateWithoutProjectInputSchema),z.lazy(() => GenDocSectionUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => GenDocSectionCreateOrConnectWithoutProjectInputSchema),z.lazy(() => GenDocSectionCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => GenDocSectionCreateManyProjectInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => GenDocSectionWhereUniqueInputSchema),z.lazy(() => GenDocSectionWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const MetaDataUncheckedCreateNestedManyWithoutProjectInputSchema: z.ZodType<Prisma.MetaDataUncheckedCreateNestedManyWithoutProjectInput> = z.object({
  create: z.union([ z.lazy(() => MetaDataCreateWithoutProjectInputSchema),z.lazy(() => MetaDataCreateWithoutProjectInputSchema).array(),z.lazy(() => MetaDataUncheckedCreateWithoutProjectInputSchema),z.lazy(() => MetaDataUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => MetaDataCreateOrConnectWithoutProjectInputSchema),z.lazy(() => MetaDataCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => MetaDataCreateManyProjectInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => MetaDataWhereUniqueInputSchema),z.lazy(() => MetaDataWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const AnswerUncheckedCreateNestedManyWithoutProjectInputSchema: z.ZodType<Prisma.AnswerUncheckedCreateNestedManyWithoutProjectInput> = z.object({
  create: z.union([ z.lazy(() => AnswerCreateWithoutProjectInputSchema),z.lazy(() => AnswerCreateWithoutProjectInputSchema).array(),z.lazy(() => AnswerUncheckedCreateWithoutProjectInputSchema),z.lazy(() => AnswerUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => AnswerCreateOrConnectWithoutProjectInputSchema),z.lazy(() => AnswerCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => AnswerCreateManyProjectInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => AnswerWhereUniqueInputSchema),z.lazy(() => AnswerWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const EnumProjectStateFieldUpdateOperationsInputSchema: z.ZodType<Prisma.EnumProjectStateFieldUpdateOperationsInput> = z.object({
  set: z.lazy(() => ProjectStateSchema).optional()
}).strict();

export const UserUpdateOneRequiredWithoutProjectsNestedInputSchema: z.ZodType<Prisma.UserUpdateOneRequiredWithoutProjectsNestedInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutProjectsInputSchema),z.lazy(() => UserUncheckedCreateWithoutProjectsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutProjectsInputSchema).optional(),
  upsert: z.lazy(() => UserUpsertWithoutProjectsInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => UserUpdateToOneWithWhereWithoutProjectsInputSchema),z.lazy(() => UserUpdateWithoutProjectsInputSchema),z.lazy(() => UserUncheckedUpdateWithoutProjectsInputSchema) ]).optional(),
}).strict();

export const ImageUpdateOneWithoutLogo_for_projectNestedInputSchema: z.ZodType<Prisma.ImageUpdateOneWithoutLogo_for_projectNestedInput> = z.object({
  create: z.union([ z.lazy(() => ImageCreateWithoutLogo_for_projectInputSchema),z.lazy(() => ImageUncheckedCreateWithoutLogo_for_projectInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ImageCreateOrConnectWithoutLogo_for_projectInputSchema).optional(),
  upsert: z.lazy(() => ImageUpsertWithoutLogo_for_projectInputSchema).optional(),
  disconnect: z.union([ z.boolean(),z.lazy(() => ImageWhereInputSchema) ]).optional(),
  delete: z.union([ z.boolean(),z.lazy(() => ImageWhereInputSchema) ]).optional(),
  connect: z.lazy(() => ImageWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => ImageUpdateToOneWithWhereWithoutLogo_for_projectInputSchema),z.lazy(() => ImageUpdateWithoutLogo_for_projectInputSchema),z.lazy(() => ImageUncheckedUpdateWithoutLogo_for_projectInputSchema) ]).optional(),
}).strict();

export const TextChunkUpdateManyWithoutProjectNestedInputSchema: z.ZodType<Prisma.TextChunkUpdateManyWithoutProjectNestedInput> = z.object({
  set: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => TextChunkUpdateWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => TextChunkUpdateWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => TextChunkUpdateManyWithWhereWithoutProjectInputSchema),z.lazy(() => TextChunkUpdateManyWithWhereWithoutProjectInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => TextChunkScalarWhereInputSchema),z.lazy(() => TextChunkScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const FolderUpdateManyWithoutProjectNestedInputSchema: z.ZodType<Prisma.FolderUpdateManyWithoutProjectNestedInput> = z.object({
  create: z.union([ z.lazy(() => FolderCreateWithoutProjectInputSchema),z.lazy(() => FolderCreateWithoutProjectInputSchema).array(),z.lazy(() => FolderUncheckedCreateWithoutProjectInputSchema),z.lazy(() => FolderUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => FolderCreateOrConnectWithoutProjectInputSchema),z.lazy(() => FolderCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => FolderUpsertWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => FolderUpsertWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => FolderCreateManyProjectInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => FolderWhereUniqueInputSchema),z.lazy(() => FolderWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => FolderWhereUniqueInputSchema),z.lazy(() => FolderWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => FolderWhereUniqueInputSchema),z.lazy(() => FolderWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => FolderWhereUniqueInputSchema),z.lazy(() => FolderWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => FolderUpdateWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => FolderUpdateWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => FolderUpdateManyWithWhereWithoutProjectInputSchema),z.lazy(() => FolderUpdateManyWithWhereWithoutProjectInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => FolderScalarWhereInputSchema),z.lazy(() => FolderScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const FileUpdateManyWithoutProjectNestedInputSchema: z.ZodType<Prisma.FileUpdateManyWithoutProjectNestedInput> = z.object({
  create: z.union([ z.lazy(() => FileCreateWithoutProjectInputSchema),z.lazy(() => FileCreateWithoutProjectInputSchema).array(),z.lazy(() => FileUncheckedCreateWithoutProjectInputSchema),z.lazy(() => FileUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => FileCreateOrConnectWithoutProjectInputSchema),z.lazy(() => FileCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => FileUpsertWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => FileUpsertWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => FileCreateManyProjectInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => FileWhereUniqueInputSchema),z.lazy(() => FileWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => FileWhereUniqueInputSchema),z.lazy(() => FileWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => FileWhereUniqueInputSchema),z.lazy(() => FileWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => FileWhereUniqueInputSchema),z.lazy(() => FileWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => FileUpdateWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => FileUpdateWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => FileUpdateManyWithWhereWithoutProjectInputSchema),z.lazy(() => FileUpdateManyWithWhereWithoutProjectInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => FileScalarWhereInputSchema),z.lazy(() => FileScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const DocumentTextUpdateManyWithoutProjectNestedInputSchema: z.ZodType<Prisma.DocumentTextUpdateManyWithoutProjectNestedInput> = z.object({
  create: z.union([ z.lazy(() => DocumentTextCreateWithoutProjectInputSchema),z.lazy(() => DocumentTextCreateWithoutProjectInputSchema).array(),z.lazy(() => DocumentTextUncheckedCreateWithoutProjectInputSchema),z.lazy(() => DocumentTextUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => DocumentTextCreateOrConnectWithoutProjectInputSchema),z.lazy(() => DocumentTextCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => DocumentTextUpsertWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => DocumentTextUpsertWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => DocumentTextCreateManyProjectInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => DocumentTextWhereUniqueInputSchema),z.lazy(() => DocumentTextWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => DocumentTextWhereUniqueInputSchema),z.lazy(() => DocumentTextWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => DocumentTextWhereUniqueInputSchema),z.lazy(() => DocumentTextWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => DocumentTextWhereUniqueInputSchema),z.lazy(() => DocumentTextWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => DocumentTextUpdateWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => DocumentTextUpdateWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => DocumentTextUpdateManyWithWhereWithoutProjectInputSchema),z.lazy(() => DocumentTextUpdateManyWithWhereWithoutProjectInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => DocumentTextScalarWhereInputSchema),z.lazy(() => DocumentTextScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const GenDocSectionUpdateManyWithoutProjectNestedInputSchema: z.ZodType<Prisma.GenDocSectionUpdateManyWithoutProjectNestedInput> = z.object({
  create: z.union([ z.lazy(() => GenDocSectionCreateWithoutProjectInputSchema),z.lazy(() => GenDocSectionCreateWithoutProjectInputSchema).array(),z.lazy(() => GenDocSectionUncheckedCreateWithoutProjectInputSchema),z.lazy(() => GenDocSectionUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => GenDocSectionCreateOrConnectWithoutProjectInputSchema),z.lazy(() => GenDocSectionCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => GenDocSectionUpsertWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => GenDocSectionUpsertWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => GenDocSectionCreateManyProjectInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => GenDocSectionWhereUniqueInputSchema),z.lazy(() => GenDocSectionWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => GenDocSectionWhereUniqueInputSchema),z.lazy(() => GenDocSectionWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => GenDocSectionWhereUniqueInputSchema),z.lazy(() => GenDocSectionWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => GenDocSectionWhereUniqueInputSchema),z.lazy(() => GenDocSectionWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => GenDocSectionUpdateWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => GenDocSectionUpdateWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => GenDocSectionUpdateManyWithWhereWithoutProjectInputSchema),z.lazy(() => GenDocSectionUpdateManyWithWhereWithoutProjectInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => GenDocSectionScalarWhereInputSchema),z.lazy(() => GenDocSectionScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const MetaDataUpdateManyWithoutProjectNestedInputSchema: z.ZodType<Prisma.MetaDataUpdateManyWithoutProjectNestedInput> = z.object({
  create: z.union([ z.lazy(() => MetaDataCreateWithoutProjectInputSchema),z.lazy(() => MetaDataCreateWithoutProjectInputSchema).array(),z.lazy(() => MetaDataUncheckedCreateWithoutProjectInputSchema),z.lazy(() => MetaDataUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => MetaDataCreateOrConnectWithoutProjectInputSchema),z.lazy(() => MetaDataCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => MetaDataUpsertWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => MetaDataUpsertWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => MetaDataCreateManyProjectInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => MetaDataWhereUniqueInputSchema),z.lazy(() => MetaDataWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => MetaDataWhereUniqueInputSchema),z.lazy(() => MetaDataWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => MetaDataWhereUniqueInputSchema),z.lazy(() => MetaDataWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => MetaDataWhereUniqueInputSchema),z.lazy(() => MetaDataWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => MetaDataUpdateWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => MetaDataUpdateWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => MetaDataUpdateManyWithWhereWithoutProjectInputSchema),z.lazy(() => MetaDataUpdateManyWithWhereWithoutProjectInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => MetaDataScalarWhereInputSchema),z.lazy(() => MetaDataScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const AnswerUpdateManyWithoutProjectNestedInputSchema: z.ZodType<Prisma.AnswerUpdateManyWithoutProjectNestedInput> = z.object({
  create: z.union([ z.lazy(() => AnswerCreateWithoutProjectInputSchema),z.lazy(() => AnswerCreateWithoutProjectInputSchema).array(),z.lazy(() => AnswerUncheckedCreateWithoutProjectInputSchema),z.lazy(() => AnswerUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => AnswerCreateOrConnectWithoutProjectInputSchema),z.lazy(() => AnswerCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => AnswerUpsertWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => AnswerUpsertWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => AnswerCreateManyProjectInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => AnswerWhereUniqueInputSchema),z.lazy(() => AnswerWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => AnswerWhereUniqueInputSchema),z.lazy(() => AnswerWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => AnswerWhereUniqueInputSchema),z.lazy(() => AnswerWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => AnswerWhereUniqueInputSchema),z.lazy(() => AnswerWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => AnswerUpdateWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => AnswerUpdateWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => AnswerUpdateManyWithWhereWithoutProjectInputSchema),z.lazy(() => AnswerUpdateManyWithWhereWithoutProjectInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => AnswerScalarWhereInputSchema),z.lazy(() => AnswerScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const NullableStringFieldUpdateOperationsInputSchema: z.ZodType<Prisma.NullableStringFieldUpdateOperationsInput> = z.object({
  set: z.string().optional().nullable()
}).strict();

export const TextChunkUncheckedUpdateManyWithoutProjectNestedInputSchema: z.ZodType<Prisma.TextChunkUncheckedUpdateManyWithoutProjectNestedInput> = z.object({
  set: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => TextChunkUpdateWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => TextChunkUpdateWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => TextChunkUpdateManyWithWhereWithoutProjectInputSchema),z.lazy(() => TextChunkUpdateManyWithWhereWithoutProjectInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => TextChunkScalarWhereInputSchema),z.lazy(() => TextChunkScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const FolderUncheckedUpdateManyWithoutProjectNestedInputSchema: z.ZodType<Prisma.FolderUncheckedUpdateManyWithoutProjectNestedInput> = z.object({
  create: z.union([ z.lazy(() => FolderCreateWithoutProjectInputSchema),z.lazy(() => FolderCreateWithoutProjectInputSchema).array(),z.lazy(() => FolderUncheckedCreateWithoutProjectInputSchema),z.lazy(() => FolderUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => FolderCreateOrConnectWithoutProjectInputSchema),z.lazy(() => FolderCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => FolderUpsertWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => FolderUpsertWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => FolderCreateManyProjectInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => FolderWhereUniqueInputSchema),z.lazy(() => FolderWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => FolderWhereUniqueInputSchema),z.lazy(() => FolderWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => FolderWhereUniqueInputSchema),z.lazy(() => FolderWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => FolderWhereUniqueInputSchema),z.lazy(() => FolderWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => FolderUpdateWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => FolderUpdateWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => FolderUpdateManyWithWhereWithoutProjectInputSchema),z.lazy(() => FolderUpdateManyWithWhereWithoutProjectInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => FolderScalarWhereInputSchema),z.lazy(() => FolderScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const FileUncheckedUpdateManyWithoutProjectNestedInputSchema: z.ZodType<Prisma.FileUncheckedUpdateManyWithoutProjectNestedInput> = z.object({
  create: z.union([ z.lazy(() => FileCreateWithoutProjectInputSchema),z.lazy(() => FileCreateWithoutProjectInputSchema).array(),z.lazy(() => FileUncheckedCreateWithoutProjectInputSchema),z.lazy(() => FileUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => FileCreateOrConnectWithoutProjectInputSchema),z.lazy(() => FileCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => FileUpsertWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => FileUpsertWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => FileCreateManyProjectInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => FileWhereUniqueInputSchema),z.lazy(() => FileWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => FileWhereUniqueInputSchema),z.lazy(() => FileWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => FileWhereUniqueInputSchema),z.lazy(() => FileWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => FileWhereUniqueInputSchema),z.lazy(() => FileWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => FileUpdateWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => FileUpdateWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => FileUpdateManyWithWhereWithoutProjectInputSchema),z.lazy(() => FileUpdateManyWithWhereWithoutProjectInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => FileScalarWhereInputSchema),z.lazy(() => FileScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const DocumentTextUncheckedUpdateManyWithoutProjectNestedInputSchema: z.ZodType<Prisma.DocumentTextUncheckedUpdateManyWithoutProjectNestedInput> = z.object({
  create: z.union([ z.lazy(() => DocumentTextCreateWithoutProjectInputSchema),z.lazy(() => DocumentTextCreateWithoutProjectInputSchema).array(),z.lazy(() => DocumentTextUncheckedCreateWithoutProjectInputSchema),z.lazy(() => DocumentTextUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => DocumentTextCreateOrConnectWithoutProjectInputSchema),z.lazy(() => DocumentTextCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => DocumentTextUpsertWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => DocumentTextUpsertWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => DocumentTextCreateManyProjectInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => DocumentTextWhereUniqueInputSchema),z.lazy(() => DocumentTextWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => DocumentTextWhereUniqueInputSchema),z.lazy(() => DocumentTextWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => DocumentTextWhereUniqueInputSchema),z.lazy(() => DocumentTextWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => DocumentTextWhereUniqueInputSchema),z.lazy(() => DocumentTextWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => DocumentTextUpdateWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => DocumentTextUpdateWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => DocumentTextUpdateManyWithWhereWithoutProjectInputSchema),z.lazy(() => DocumentTextUpdateManyWithWhereWithoutProjectInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => DocumentTextScalarWhereInputSchema),z.lazy(() => DocumentTextScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const GenDocSectionUncheckedUpdateManyWithoutProjectNestedInputSchema: z.ZodType<Prisma.GenDocSectionUncheckedUpdateManyWithoutProjectNestedInput> = z.object({
  create: z.union([ z.lazy(() => GenDocSectionCreateWithoutProjectInputSchema),z.lazy(() => GenDocSectionCreateWithoutProjectInputSchema).array(),z.lazy(() => GenDocSectionUncheckedCreateWithoutProjectInputSchema),z.lazy(() => GenDocSectionUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => GenDocSectionCreateOrConnectWithoutProjectInputSchema),z.lazy(() => GenDocSectionCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => GenDocSectionUpsertWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => GenDocSectionUpsertWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => GenDocSectionCreateManyProjectInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => GenDocSectionWhereUniqueInputSchema),z.lazy(() => GenDocSectionWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => GenDocSectionWhereUniqueInputSchema),z.lazy(() => GenDocSectionWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => GenDocSectionWhereUniqueInputSchema),z.lazy(() => GenDocSectionWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => GenDocSectionWhereUniqueInputSchema),z.lazy(() => GenDocSectionWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => GenDocSectionUpdateWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => GenDocSectionUpdateWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => GenDocSectionUpdateManyWithWhereWithoutProjectInputSchema),z.lazy(() => GenDocSectionUpdateManyWithWhereWithoutProjectInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => GenDocSectionScalarWhereInputSchema),z.lazy(() => GenDocSectionScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const MetaDataUncheckedUpdateManyWithoutProjectNestedInputSchema: z.ZodType<Prisma.MetaDataUncheckedUpdateManyWithoutProjectNestedInput> = z.object({
  create: z.union([ z.lazy(() => MetaDataCreateWithoutProjectInputSchema),z.lazy(() => MetaDataCreateWithoutProjectInputSchema).array(),z.lazy(() => MetaDataUncheckedCreateWithoutProjectInputSchema),z.lazy(() => MetaDataUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => MetaDataCreateOrConnectWithoutProjectInputSchema),z.lazy(() => MetaDataCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => MetaDataUpsertWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => MetaDataUpsertWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => MetaDataCreateManyProjectInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => MetaDataWhereUniqueInputSchema),z.lazy(() => MetaDataWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => MetaDataWhereUniqueInputSchema),z.lazy(() => MetaDataWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => MetaDataWhereUniqueInputSchema),z.lazy(() => MetaDataWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => MetaDataWhereUniqueInputSchema),z.lazy(() => MetaDataWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => MetaDataUpdateWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => MetaDataUpdateWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => MetaDataUpdateManyWithWhereWithoutProjectInputSchema),z.lazy(() => MetaDataUpdateManyWithWhereWithoutProjectInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => MetaDataScalarWhereInputSchema),z.lazy(() => MetaDataScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const AnswerUncheckedUpdateManyWithoutProjectNestedInputSchema: z.ZodType<Prisma.AnswerUncheckedUpdateManyWithoutProjectNestedInput> = z.object({
  create: z.union([ z.lazy(() => AnswerCreateWithoutProjectInputSchema),z.lazy(() => AnswerCreateWithoutProjectInputSchema).array(),z.lazy(() => AnswerUncheckedCreateWithoutProjectInputSchema),z.lazy(() => AnswerUncheckedCreateWithoutProjectInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => AnswerCreateOrConnectWithoutProjectInputSchema),z.lazy(() => AnswerCreateOrConnectWithoutProjectInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => AnswerUpsertWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => AnswerUpsertWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  createMany: z.lazy(() => AnswerCreateManyProjectInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => AnswerWhereUniqueInputSchema),z.lazy(() => AnswerWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => AnswerWhereUniqueInputSchema),z.lazy(() => AnswerWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => AnswerWhereUniqueInputSchema),z.lazy(() => AnswerWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => AnswerWhereUniqueInputSchema),z.lazy(() => AnswerWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => AnswerUpdateWithWhereUniqueWithoutProjectInputSchema),z.lazy(() => AnswerUpdateWithWhereUniqueWithoutProjectInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => AnswerUpdateManyWithWhereWithoutProjectInputSchema),z.lazy(() => AnswerUpdateManyWithWhereWithoutProjectInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => AnswerScalarWhereInputSchema),z.lazy(() => AnswerScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const ProjectCreateNestedOneWithoutFolderInputSchema: z.ZodType<Prisma.ProjectCreateNestedOneWithoutFolderInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutFolderInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutFolderInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ProjectCreateOrConnectWithoutFolderInputSchema).optional(),
  connect: z.lazy(() => ProjectWhereUniqueInputSchema).optional()
}).strict();

export const FileCreateNestedManyWithoutFolderInputSchema: z.ZodType<Prisma.FileCreateNestedManyWithoutFolderInput> = z.object({
  create: z.union([ z.lazy(() => FileCreateWithoutFolderInputSchema),z.lazy(() => FileCreateWithoutFolderInputSchema).array(),z.lazy(() => FileUncheckedCreateWithoutFolderInputSchema),z.lazy(() => FileUncheckedCreateWithoutFolderInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => FileCreateOrConnectWithoutFolderInputSchema),z.lazy(() => FileCreateOrConnectWithoutFolderInputSchema).array() ]).optional(),
  createMany: z.lazy(() => FileCreateManyFolderInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => FileWhereUniqueInputSchema),z.lazy(() => FileWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const FolderCreateNestedManyWithoutParentInputSchema: z.ZodType<Prisma.FolderCreateNestedManyWithoutParentInput> = z.object({
  create: z.union([ z.lazy(() => FolderCreateWithoutParentInputSchema),z.lazy(() => FolderCreateWithoutParentInputSchema).array(),z.lazy(() => FolderUncheckedCreateWithoutParentInputSchema),z.lazy(() => FolderUncheckedCreateWithoutParentInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => FolderCreateOrConnectWithoutParentInputSchema),z.lazy(() => FolderCreateOrConnectWithoutParentInputSchema).array() ]).optional(),
  createMany: z.lazy(() => FolderCreateManyParentInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => FolderWhereUniqueInputSchema),z.lazy(() => FolderWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const FolderCreateNestedOneWithoutFoldersInputSchema: z.ZodType<Prisma.FolderCreateNestedOneWithoutFoldersInput> = z.object({
  create: z.union([ z.lazy(() => FolderCreateWithoutFoldersInputSchema),z.lazy(() => FolderUncheckedCreateWithoutFoldersInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => FolderCreateOrConnectWithoutFoldersInputSchema).optional(),
  connect: z.lazy(() => FolderWhereUniqueInputSchema).optional()
}).strict();

export const FileUncheckedCreateNestedManyWithoutFolderInputSchema: z.ZodType<Prisma.FileUncheckedCreateNestedManyWithoutFolderInput> = z.object({
  create: z.union([ z.lazy(() => FileCreateWithoutFolderInputSchema),z.lazy(() => FileCreateWithoutFolderInputSchema).array(),z.lazy(() => FileUncheckedCreateWithoutFolderInputSchema),z.lazy(() => FileUncheckedCreateWithoutFolderInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => FileCreateOrConnectWithoutFolderInputSchema),z.lazy(() => FileCreateOrConnectWithoutFolderInputSchema).array() ]).optional(),
  createMany: z.lazy(() => FileCreateManyFolderInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => FileWhereUniqueInputSchema),z.lazy(() => FileWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const FolderUncheckedCreateNestedManyWithoutParentInputSchema: z.ZodType<Prisma.FolderUncheckedCreateNestedManyWithoutParentInput> = z.object({
  create: z.union([ z.lazy(() => FolderCreateWithoutParentInputSchema),z.lazy(() => FolderCreateWithoutParentInputSchema).array(),z.lazy(() => FolderUncheckedCreateWithoutParentInputSchema),z.lazy(() => FolderUncheckedCreateWithoutParentInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => FolderCreateOrConnectWithoutParentInputSchema),z.lazy(() => FolderCreateOrConnectWithoutParentInputSchema).array() ]).optional(),
  createMany: z.lazy(() => FolderCreateManyParentInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => FolderWhereUniqueInputSchema),z.lazy(() => FolderWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const ProjectUpdateOneRequiredWithoutFolderNestedInputSchema: z.ZodType<Prisma.ProjectUpdateOneRequiredWithoutFolderNestedInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutFolderInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutFolderInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ProjectCreateOrConnectWithoutFolderInputSchema).optional(),
  upsert: z.lazy(() => ProjectUpsertWithoutFolderInputSchema).optional(),
  connect: z.lazy(() => ProjectWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => ProjectUpdateToOneWithWhereWithoutFolderInputSchema),z.lazy(() => ProjectUpdateWithoutFolderInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutFolderInputSchema) ]).optional(),
}).strict();

export const FileUpdateManyWithoutFolderNestedInputSchema: z.ZodType<Prisma.FileUpdateManyWithoutFolderNestedInput> = z.object({
  create: z.union([ z.lazy(() => FileCreateWithoutFolderInputSchema),z.lazy(() => FileCreateWithoutFolderInputSchema).array(),z.lazy(() => FileUncheckedCreateWithoutFolderInputSchema),z.lazy(() => FileUncheckedCreateWithoutFolderInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => FileCreateOrConnectWithoutFolderInputSchema),z.lazy(() => FileCreateOrConnectWithoutFolderInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => FileUpsertWithWhereUniqueWithoutFolderInputSchema),z.lazy(() => FileUpsertWithWhereUniqueWithoutFolderInputSchema).array() ]).optional(),
  createMany: z.lazy(() => FileCreateManyFolderInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => FileWhereUniqueInputSchema),z.lazy(() => FileWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => FileWhereUniqueInputSchema),z.lazy(() => FileWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => FileWhereUniqueInputSchema),z.lazy(() => FileWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => FileWhereUniqueInputSchema),z.lazy(() => FileWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => FileUpdateWithWhereUniqueWithoutFolderInputSchema),z.lazy(() => FileUpdateWithWhereUniqueWithoutFolderInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => FileUpdateManyWithWhereWithoutFolderInputSchema),z.lazy(() => FileUpdateManyWithWhereWithoutFolderInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => FileScalarWhereInputSchema),z.lazy(() => FileScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const FolderUpdateManyWithoutParentNestedInputSchema: z.ZodType<Prisma.FolderUpdateManyWithoutParentNestedInput> = z.object({
  create: z.union([ z.lazy(() => FolderCreateWithoutParentInputSchema),z.lazy(() => FolderCreateWithoutParentInputSchema).array(),z.lazy(() => FolderUncheckedCreateWithoutParentInputSchema),z.lazy(() => FolderUncheckedCreateWithoutParentInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => FolderCreateOrConnectWithoutParentInputSchema),z.lazy(() => FolderCreateOrConnectWithoutParentInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => FolderUpsertWithWhereUniqueWithoutParentInputSchema),z.lazy(() => FolderUpsertWithWhereUniqueWithoutParentInputSchema).array() ]).optional(),
  createMany: z.lazy(() => FolderCreateManyParentInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => FolderWhereUniqueInputSchema),z.lazy(() => FolderWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => FolderWhereUniqueInputSchema),z.lazy(() => FolderWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => FolderWhereUniqueInputSchema),z.lazy(() => FolderWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => FolderWhereUniqueInputSchema),z.lazy(() => FolderWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => FolderUpdateWithWhereUniqueWithoutParentInputSchema),z.lazy(() => FolderUpdateWithWhereUniqueWithoutParentInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => FolderUpdateManyWithWhereWithoutParentInputSchema),z.lazy(() => FolderUpdateManyWithWhereWithoutParentInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => FolderScalarWhereInputSchema),z.lazy(() => FolderScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const FolderUpdateOneWithoutFoldersNestedInputSchema: z.ZodType<Prisma.FolderUpdateOneWithoutFoldersNestedInput> = z.object({
  create: z.union([ z.lazy(() => FolderCreateWithoutFoldersInputSchema),z.lazy(() => FolderUncheckedCreateWithoutFoldersInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => FolderCreateOrConnectWithoutFoldersInputSchema).optional(),
  upsert: z.lazy(() => FolderUpsertWithoutFoldersInputSchema).optional(),
  disconnect: z.union([ z.boolean(),z.lazy(() => FolderWhereInputSchema) ]).optional(),
  delete: z.union([ z.boolean(),z.lazy(() => FolderWhereInputSchema) ]).optional(),
  connect: z.lazy(() => FolderWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => FolderUpdateToOneWithWhereWithoutFoldersInputSchema),z.lazy(() => FolderUpdateWithoutFoldersInputSchema),z.lazy(() => FolderUncheckedUpdateWithoutFoldersInputSchema) ]).optional(),
}).strict();

export const FileUncheckedUpdateManyWithoutFolderNestedInputSchema: z.ZodType<Prisma.FileUncheckedUpdateManyWithoutFolderNestedInput> = z.object({
  create: z.union([ z.lazy(() => FileCreateWithoutFolderInputSchema),z.lazy(() => FileCreateWithoutFolderInputSchema).array(),z.lazy(() => FileUncheckedCreateWithoutFolderInputSchema),z.lazy(() => FileUncheckedCreateWithoutFolderInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => FileCreateOrConnectWithoutFolderInputSchema),z.lazy(() => FileCreateOrConnectWithoutFolderInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => FileUpsertWithWhereUniqueWithoutFolderInputSchema),z.lazy(() => FileUpsertWithWhereUniqueWithoutFolderInputSchema).array() ]).optional(),
  createMany: z.lazy(() => FileCreateManyFolderInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => FileWhereUniqueInputSchema),z.lazy(() => FileWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => FileWhereUniqueInputSchema),z.lazy(() => FileWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => FileWhereUniqueInputSchema),z.lazy(() => FileWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => FileWhereUniqueInputSchema),z.lazy(() => FileWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => FileUpdateWithWhereUniqueWithoutFolderInputSchema),z.lazy(() => FileUpdateWithWhereUniqueWithoutFolderInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => FileUpdateManyWithWhereWithoutFolderInputSchema),z.lazy(() => FileUpdateManyWithWhereWithoutFolderInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => FileScalarWhereInputSchema),z.lazy(() => FileScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const FolderUncheckedUpdateManyWithoutParentNestedInputSchema: z.ZodType<Prisma.FolderUncheckedUpdateManyWithoutParentNestedInput> = z.object({
  create: z.union([ z.lazy(() => FolderCreateWithoutParentInputSchema),z.lazy(() => FolderCreateWithoutParentInputSchema).array(),z.lazy(() => FolderUncheckedCreateWithoutParentInputSchema),z.lazy(() => FolderUncheckedCreateWithoutParentInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => FolderCreateOrConnectWithoutParentInputSchema),z.lazy(() => FolderCreateOrConnectWithoutParentInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => FolderUpsertWithWhereUniqueWithoutParentInputSchema),z.lazy(() => FolderUpsertWithWhereUniqueWithoutParentInputSchema).array() ]).optional(),
  createMany: z.lazy(() => FolderCreateManyParentInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => FolderWhereUniqueInputSchema),z.lazy(() => FolderWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => FolderWhereUniqueInputSchema),z.lazy(() => FolderWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => FolderWhereUniqueInputSchema),z.lazy(() => FolderWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => FolderWhereUniqueInputSchema),z.lazy(() => FolderWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => FolderUpdateWithWhereUniqueWithoutParentInputSchema),z.lazy(() => FolderUpdateWithWhereUniqueWithoutParentInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => FolderUpdateManyWithWhereWithoutParentInputSchema),z.lazy(() => FolderUpdateManyWithWhereWithoutParentInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => FolderScalarWhereInputSchema),z.lazy(() => FolderScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const ProjectCreateNestedOneWithoutFileInputSchema: z.ZodType<Prisma.ProjectCreateNestedOneWithoutFileInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutFileInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutFileInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ProjectCreateOrConnectWithoutFileInputSchema).optional(),
  connect: z.lazy(() => ProjectWhereUniqueInputSchema).optional()
}).strict();

export const FolderCreateNestedOneWithoutFilesInputSchema: z.ZodType<Prisma.FolderCreateNestedOneWithoutFilesInput> = z.object({
  create: z.union([ z.lazy(() => FolderCreateWithoutFilesInputSchema),z.lazy(() => FolderUncheckedCreateWithoutFilesInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => FolderCreateOrConnectWithoutFilesInputSchema).optional(),
  connect: z.lazy(() => FolderWhereUniqueInputSchema).optional()
}).strict();

export const TextChunkCreateNestedManyWithoutFileInputSchema: z.ZodType<Prisma.TextChunkCreateNestedManyWithoutFileInput> = z.object({
  connect: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const DocumentTextCreateNestedManyWithoutFileInputSchema: z.ZodType<Prisma.DocumentTextCreateNestedManyWithoutFileInput> = z.object({
  create: z.union([ z.lazy(() => DocumentTextCreateWithoutFileInputSchema),z.lazy(() => DocumentTextCreateWithoutFileInputSchema).array(),z.lazy(() => DocumentTextUncheckedCreateWithoutFileInputSchema),z.lazy(() => DocumentTextUncheckedCreateWithoutFileInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => DocumentTextCreateOrConnectWithoutFileInputSchema),z.lazy(() => DocumentTextCreateOrConnectWithoutFileInputSchema).array() ]).optional(),
  createMany: z.lazy(() => DocumentTextCreateManyFileInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => DocumentTextWhereUniqueInputSchema),z.lazy(() => DocumentTextWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const ImageCreateNestedManyWithoutFileInputSchema: z.ZodType<Prisma.ImageCreateNestedManyWithoutFileInput> = z.object({
  create: z.union([ z.lazy(() => ImageCreateWithoutFileInputSchema),z.lazy(() => ImageCreateWithoutFileInputSchema).array(),z.lazy(() => ImageUncheckedCreateWithoutFileInputSchema),z.lazy(() => ImageUncheckedCreateWithoutFileInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ImageCreateOrConnectWithoutFileInputSchema),z.lazy(() => ImageCreateOrConnectWithoutFileInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ImageCreateManyFileInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => ImageWhereUniqueInputSchema),z.lazy(() => ImageWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const TextChunkUncheckedCreateNestedManyWithoutFileInputSchema: z.ZodType<Prisma.TextChunkUncheckedCreateNestedManyWithoutFileInput> = z.object({
  connect: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const DocumentTextUncheckedCreateNestedManyWithoutFileInputSchema: z.ZodType<Prisma.DocumentTextUncheckedCreateNestedManyWithoutFileInput> = z.object({
  create: z.union([ z.lazy(() => DocumentTextCreateWithoutFileInputSchema),z.lazy(() => DocumentTextCreateWithoutFileInputSchema).array(),z.lazy(() => DocumentTextUncheckedCreateWithoutFileInputSchema),z.lazy(() => DocumentTextUncheckedCreateWithoutFileInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => DocumentTextCreateOrConnectWithoutFileInputSchema),z.lazy(() => DocumentTextCreateOrConnectWithoutFileInputSchema).array() ]).optional(),
  createMany: z.lazy(() => DocumentTextCreateManyFileInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => DocumentTextWhereUniqueInputSchema),z.lazy(() => DocumentTextWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const ImageUncheckedCreateNestedManyWithoutFileInputSchema: z.ZodType<Prisma.ImageUncheckedCreateNestedManyWithoutFileInput> = z.object({
  create: z.union([ z.lazy(() => ImageCreateWithoutFileInputSchema),z.lazy(() => ImageCreateWithoutFileInputSchema).array(),z.lazy(() => ImageUncheckedCreateWithoutFileInputSchema),z.lazy(() => ImageUncheckedCreateWithoutFileInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ImageCreateOrConnectWithoutFileInputSchema),z.lazy(() => ImageCreateOrConnectWithoutFileInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ImageCreateManyFileInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => ImageWhereUniqueInputSchema),z.lazy(() => ImageWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const ProjectUpdateOneRequiredWithoutFileNestedInputSchema: z.ZodType<Prisma.ProjectUpdateOneRequiredWithoutFileNestedInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutFileInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutFileInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ProjectCreateOrConnectWithoutFileInputSchema).optional(),
  upsert: z.lazy(() => ProjectUpsertWithoutFileInputSchema).optional(),
  connect: z.lazy(() => ProjectWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => ProjectUpdateToOneWithWhereWithoutFileInputSchema),z.lazy(() => ProjectUpdateWithoutFileInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutFileInputSchema) ]).optional(),
}).strict();

export const FolderUpdateOneRequiredWithoutFilesNestedInputSchema: z.ZodType<Prisma.FolderUpdateOneRequiredWithoutFilesNestedInput> = z.object({
  create: z.union([ z.lazy(() => FolderCreateWithoutFilesInputSchema),z.lazy(() => FolderUncheckedCreateWithoutFilesInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => FolderCreateOrConnectWithoutFilesInputSchema).optional(),
  upsert: z.lazy(() => FolderUpsertWithoutFilesInputSchema).optional(),
  connect: z.lazy(() => FolderWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => FolderUpdateToOneWithWhereWithoutFilesInputSchema),z.lazy(() => FolderUpdateWithoutFilesInputSchema),z.lazy(() => FolderUncheckedUpdateWithoutFilesInputSchema) ]).optional(),
}).strict();

export const TextChunkUpdateManyWithoutFileNestedInputSchema: z.ZodType<Prisma.TextChunkUpdateManyWithoutFileNestedInput> = z.object({
  set: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => TextChunkUpdateWithWhereUniqueWithoutFileInputSchema),z.lazy(() => TextChunkUpdateWithWhereUniqueWithoutFileInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => TextChunkUpdateManyWithWhereWithoutFileInputSchema),z.lazy(() => TextChunkUpdateManyWithWhereWithoutFileInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => TextChunkScalarWhereInputSchema),z.lazy(() => TextChunkScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const DocumentTextUpdateManyWithoutFileNestedInputSchema: z.ZodType<Prisma.DocumentTextUpdateManyWithoutFileNestedInput> = z.object({
  create: z.union([ z.lazy(() => DocumentTextCreateWithoutFileInputSchema),z.lazy(() => DocumentTextCreateWithoutFileInputSchema).array(),z.lazy(() => DocumentTextUncheckedCreateWithoutFileInputSchema),z.lazy(() => DocumentTextUncheckedCreateWithoutFileInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => DocumentTextCreateOrConnectWithoutFileInputSchema),z.lazy(() => DocumentTextCreateOrConnectWithoutFileInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => DocumentTextUpsertWithWhereUniqueWithoutFileInputSchema),z.lazy(() => DocumentTextUpsertWithWhereUniqueWithoutFileInputSchema).array() ]).optional(),
  createMany: z.lazy(() => DocumentTextCreateManyFileInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => DocumentTextWhereUniqueInputSchema),z.lazy(() => DocumentTextWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => DocumentTextWhereUniqueInputSchema),z.lazy(() => DocumentTextWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => DocumentTextWhereUniqueInputSchema),z.lazy(() => DocumentTextWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => DocumentTextWhereUniqueInputSchema),z.lazy(() => DocumentTextWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => DocumentTextUpdateWithWhereUniqueWithoutFileInputSchema),z.lazy(() => DocumentTextUpdateWithWhereUniqueWithoutFileInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => DocumentTextUpdateManyWithWhereWithoutFileInputSchema),z.lazy(() => DocumentTextUpdateManyWithWhereWithoutFileInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => DocumentTextScalarWhereInputSchema),z.lazy(() => DocumentTextScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const ImageUpdateManyWithoutFileNestedInputSchema: z.ZodType<Prisma.ImageUpdateManyWithoutFileNestedInput> = z.object({
  create: z.union([ z.lazy(() => ImageCreateWithoutFileInputSchema),z.lazy(() => ImageCreateWithoutFileInputSchema).array(),z.lazy(() => ImageUncheckedCreateWithoutFileInputSchema),z.lazy(() => ImageUncheckedCreateWithoutFileInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ImageCreateOrConnectWithoutFileInputSchema),z.lazy(() => ImageCreateOrConnectWithoutFileInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => ImageUpsertWithWhereUniqueWithoutFileInputSchema),z.lazy(() => ImageUpsertWithWhereUniqueWithoutFileInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ImageCreateManyFileInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => ImageWhereUniqueInputSchema),z.lazy(() => ImageWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => ImageWhereUniqueInputSchema),z.lazy(() => ImageWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => ImageWhereUniqueInputSchema),z.lazy(() => ImageWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => ImageWhereUniqueInputSchema),z.lazy(() => ImageWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => ImageUpdateWithWhereUniqueWithoutFileInputSchema),z.lazy(() => ImageUpdateWithWhereUniqueWithoutFileInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => ImageUpdateManyWithWhereWithoutFileInputSchema),z.lazy(() => ImageUpdateManyWithWhereWithoutFileInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => ImageScalarWhereInputSchema),z.lazy(() => ImageScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const TextChunkUncheckedUpdateManyWithoutFileNestedInputSchema: z.ZodType<Prisma.TextChunkUncheckedUpdateManyWithoutFileNestedInput> = z.object({
  set: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => TextChunkUpdateWithWhereUniqueWithoutFileInputSchema),z.lazy(() => TextChunkUpdateWithWhereUniqueWithoutFileInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => TextChunkUpdateManyWithWhereWithoutFileInputSchema),z.lazy(() => TextChunkUpdateManyWithWhereWithoutFileInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => TextChunkScalarWhereInputSchema),z.lazy(() => TextChunkScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const DocumentTextUncheckedUpdateManyWithoutFileNestedInputSchema: z.ZodType<Prisma.DocumentTextUncheckedUpdateManyWithoutFileNestedInput> = z.object({
  create: z.union([ z.lazy(() => DocumentTextCreateWithoutFileInputSchema),z.lazy(() => DocumentTextCreateWithoutFileInputSchema).array(),z.lazy(() => DocumentTextUncheckedCreateWithoutFileInputSchema),z.lazy(() => DocumentTextUncheckedCreateWithoutFileInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => DocumentTextCreateOrConnectWithoutFileInputSchema),z.lazy(() => DocumentTextCreateOrConnectWithoutFileInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => DocumentTextUpsertWithWhereUniqueWithoutFileInputSchema),z.lazy(() => DocumentTextUpsertWithWhereUniqueWithoutFileInputSchema).array() ]).optional(),
  createMany: z.lazy(() => DocumentTextCreateManyFileInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => DocumentTextWhereUniqueInputSchema),z.lazy(() => DocumentTextWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => DocumentTextWhereUniqueInputSchema),z.lazy(() => DocumentTextWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => DocumentTextWhereUniqueInputSchema),z.lazy(() => DocumentTextWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => DocumentTextWhereUniqueInputSchema),z.lazy(() => DocumentTextWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => DocumentTextUpdateWithWhereUniqueWithoutFileInputSchema),z.lazy(() => DocumentTextUpdateWithWhereUniqueWithoutFileInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => DocumentTextUpdateManyWithWhereWithoutFileInputSchema),z.lazy(() => DocumentTextUpdateManyWithWhereWithoutFileInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => DocumentTextScalarWhereInputSchema),z.lazy(() => DocumentTextScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const ImageUncheckedUpdateManyWithoutFileNestedInputSchema: z.ZodType<Prisma.ImageUncheckedUpdateManyWithoutFileNestedInput> = z.object({
  create: z.union([ z.lazy(() => ImageCreateWithoutFileInputSchema),z.lazy(() => ImageCreateWithoutFileInputSchema).array(),z.lazy(() => ImageUncheckedCreateWithoutFileInputSchema),z.lazy(() => ImageUncheckedCreateWithoutFileInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ImageCreateOrConnectWithoutFileInputSchema),z.lazy(() => ImageCreateOrConnectWithoutFileInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => ImageUpsertWithWhereUniqueWithoutFileInputSchema),z.lazy(() => ImageUpsertWithWhereUniqueWithoutFileInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ImageCreateManyFileInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => ImageWhereUniqueInputSchema),z.lazy(() => ImageWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => ImageWhereUniqueInputSchema),z.lazy(() => ImageWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => ImageWhereUniqueInputSchema),z.lazy(() => ImageWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => ImageWhereUniqueInputSchema),z.lazy(() => ImageWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => ImageUpdateWithWhereUniqueWithoutFileInputSchema),z.lazy(() => ImageUpdateWithWhereUniqueWithoutFileInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => ImageUpdateManyWithWhereWithoutFileInputSchema),z.lazy(() => ImageUpdateManyWithWhereWithoutFileInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => ImageScalarWhereInputSchema),z.lazy(() => ImageScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const UserCreateNestedOneWithoutAccountsInputSchema: z.ZodType<Prisma.UserCreateNestedOneWithoutAccountsInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutAccountsInputSchema),z.lazy(() => UserUncheckedCreateWithoutAccountsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutAccountsInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional()
}).strict();

export const UserUpdateOneRequiredWithoutAccountsNestedInputSchema: z.ZodType<Prisma.UserUpdateOneRequiredWithoutAccountsNestedInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutAccountsInputSchema),z.lazy(() => UserUncheckedCreateWithoutAccountsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutAccountsInputSchema).optional(),
  upsert: z.lazy(() => UserUpsertWithoutAccountsInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => UserUpdateToOneWithWhereWithoutAccountsInputSchema),z.lazy(() => UserUpdateWithoutAccountsInputSchema),z.lazy(() => UserUncheckedUpdateWithoutAccountsInputSchema) ]).optional(),
}).strict();

export const UserCreateNestedOneWithoutSessionsInputSchema: z.ZodType<Prisma.UserCreateNestedOneWithoutSessionsInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutSessionsInputSchema),z.lazy(() => UserUncheckedCreateWithoutSessionsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutSessionsInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional()
}).strict();

export const UserUpdateOneRequiredWithoutSessionsNestedInputSchema: z.ZodType<Prisma.UserUpdateOneRequiredWithoutSessionsNestedInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutSessionsInputSchema),z.lazy(() => UserUncheckedCreateWithoutSessionsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutSessionsInputSchema).optional(),
  upsert: z.lazy(() => UserUpsertWithoutSessionsInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => UserUpdateToOneWithWhereWithoutSessionsInputSchema),z.lazy(() => UserUpdateWithoutSessionsInputSchema),z.lazy(() => UserUncheckedUpdateWithoutSessionsInputSchema) ]).optional(),
}).strict();

export const AccountCreateNestedManyWithoutUserInputSchema: z.ZodType<Prisma.AccountCreateNestedManyWithoutUserInput> = z.object({
  create: z.union([ z.lazy(() => AccountCreateWithoutUserInputSchema),z.lazy(() => AccountCreateWithoutUserInputSchema).array(),z.lazy(() => AccountUncheckedCreateWithoutUserInputSchema),z.lazy(() => AccountUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => AccountCreateOrConnectWithoutUserInputSchema),z.lazy(() => AccountCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => AccountCreateManyUserInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => AccountWhereUniqueInputSchema),z.lazy(() => AccountWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const SessionCreateNestedManyWithoutUserInputSchema: z.ZodType<Prisma.SessionCreateNestedManyWithoutUserInput> = z.object({
  create: z.union([ z.lazy(() => SessionCreateWithoutUserInputSchema),z.lazy(() => SessionCreateWithoutUserInputSchema).array(),z.lazy(() => SessionUncheckedCreateWithoutUserInputSchema),z.lazy(() => SessionUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => SessionCreateOrConnectWithoutUserInputSchema),z.lazy(() => SessionCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => SessionCreateManyUserInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => SessionWhereUniqueInputSchema),z.lazy(() => SessionWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const ProjectCreateNestedManyWithoutUserInputSchema: z.ZodType<Prisma.ProjectCreateNestedManyWithoutUserInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutUserInputSchema),z.lazy(() => ProjectCreateWithoutUserInputSchema).array(),z.lazy(() => ProjectUncheckedCreateWithoutUserInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ProjectCreateOrConnectWithoutUserInputSchema),z.lazy(() => ProjectCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ProjectCreateManyUserInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => ProjectWhereUniqueInputSchema),z.lazy(() => ProjectWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const CheckoutSessionCreateNestedManyWithoutUserInputSchema: z.ZodType<Prisma.CheckoutSessionCreateNestedManyWithoutUserInput> = z.object({
  create: z.union([ z.lazy(() => CheckoutSessionCreateWithoutUserInputSchema),z.lazy(() => CheckoutSessionCreateWithoutUserInputSchema).array(),z.lazy(() => CheckoutSessionUncheckedCreateWithoutUserInputSchema),z.lazy(() => CheckoutSessionUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => CheckoutSessionCreateOrConnectWithoutUserInputSchema),z.lazy(() => CheckoutSessionCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => CheckoutSessionCreateManyUserInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => CheckoutSessionWhereUniqueInputSchema),z.lazy(() => CheckoutSessionWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const AccountUncheckedCreateNestedManyWithoutUserInputSchema: z.ZodType<Prisma.AccountUncheckedCreateNestedManyWithoutUserInput> = z.object({
  create: z.union([ z.lazy(() => AccountCreateWithoutUserInputSchema),z.lazy(() => AccountCreateWithoutUserInputSchema).array(),z.lazy(() => AccountUncheckedCreateWithoutUserInputSchema),z.lazy(() => AccountUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => AccountCreateOrConnectWithoutUserInputSchema),z.lazy(() => AccountCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => AccountCreateManyUserInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => AccountWhereUniqueInputSchema),z.lazy(() => AccountWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const SessionUncheckedCreateNestedManyWithoutUserInputSchema: z.ZodType<Prisma.SessionUncheckedCreateNestedManyWithoutUserInput> = z.object({
  create: z.union([ z.lazy(() => SessionCreateWithoutUserInputSchema),z.lazy(() => SessionCreateWithoutUserInputSchema).array(),z.lazy(() => SessionUncheckedCreateWithoutUserInputSchema),z.lazy(() => SessionUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => SessionCreateOrConnectWithoutUserInputSchema),z.lazy(() => SessionCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => SessionCreateManyUserInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => SessionWhereUniqueInputSchema),z.lazy(() => SessionWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const ProjectUncheckedCreateNestedManyWithoutUserInputSchema: z.ZodType<Prisma.ProjectUncheckedCreateNestedManyWithoutUserInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutUserInputSchema),z.lazy(() => ProjectCreateWithoutUserInputSchema).array(),z.lazy(() => ProjectUncheckedCreateWithoutUserInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ProjectCreateOrConnectWithoutUserInputSchema),z.lazy(() => ProjectCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ProjectCreateManyUserInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => ProjectWhereUniqueInputSchema),z.lazy(() => ProjectWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const CheckoutSessionUncheckedCreateNestedManyWithoutUserInputSchema: z.ZodType<Prisma.CheckoutSessionUncheckedCreateNestedManyWithoutUserInput> = z.object({
  create: z.union([ z.lazy(() => CheckoutSessionCreateWithoutUserInputSchema),z.lazy(() => CheckoutSessionCreateWithoutUserInputSchema).array(),z.lazy(() => CheckoutSessionUncheckedCreateWithoutUserInputSchema),z.lazy(() => CheckoutSessionUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => CheckoutSessionCreateOrConnectWithoutUserInputSchema),z.lazy(() => CheckoutSessionCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => CheckoutSessionCreateManyUserInputEnvelopeSchema).optional(),
  connect: z.union([ z.lazy(() => CheckoutSessionWhereUniqueInputSchema),z.lazy(() => CheckoutSessionWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const NullableDateTimeFieldUpdateOperationsInputSchema: z.ZodType<Prisma.NullableDateTimeFieldUpdateOperationsInput> = z.object({
  set: z.coerce.date().optional().nullable()
}).strict();

export const AccountUpdateManyWithoutUserNestedInputSchema: z.ZodType<Prisma.AccountUpdateManyWithoutUserNestedInput> = z.object({
  create: z.union([ z.lazy(() => AccountCreateWithoutUserInputSchema),z.lazy(() => AccountCreateWithoutUserInputSchema).array(),z.lazy(() => AccountUncheckedCreateWithoutUserInputSchema),z.lazy(() => AccountUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => AccountCreateOrConnectWithoutUserInputSchema),z.lazy(() => AccountCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => AccountUpsertWithWhereUniqueWithoutUserInputSchema),z.lazy(() => AccountUpsertWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => AccountCreateManyUserInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => AccountWhereUniqueInputSchema),z.lazy(() => AccountWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => AccountWhereUniqueInputSchema),z.lazy(() => AccountWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => AccountWhereUniqueInputSchema),z.lazy(() => AccountWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => AccountWhereUniqueInputSchema),z.lazy(() => AccountWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => AccountUpdateWithWhereUniqueWithoutUserInputSchema),z.lazy(() => AccountUpdateWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => AccountUpdateManyWithWhereWithoutUserInputSchema),z.lazy(() => AccountUpdateManyWithWhereWithoutUserInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => AccountScalarWhereInputSchema),z.lazy(() => AccountScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const SessionUpdateManyWithoutUserNestedInputSchema: z.ZodType<Prisma.SessionUpdateManyWithoutUserNestedInput> = z.object({
  create: z.union([ z.lazy(() => SessionCreateWithoutUserInputSchema),z.lazy(() => SessionCreateWithoutUserInputSchema).array(),z.lazy(() => SessionUncheckedCreateWithoutUserInputSchema),z.lazy(() => SessionUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => SessionCreateOrConnectWithoutUserInputSchema),z.lazy(() => SessionCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => SessionUpsertWithWhereUniqueWithoutUserInputSchema),z.lazy(() => SessionUpsertWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => SessionCreateManyUserInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => SessionWhereUniqueInputSchema),z.lazy(() => SessionWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => SessionWhereUniqueInputSchema),z.lazy(() => SessionWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => SessionWhereUniqueInputSchema),z.lazy(() => SessionWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => SessionWhereUniqueInputSchema),z.lazy(() => SessionWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => SessionUpdateWithWhereUniqueWithoutUserInputSchema),z.lazy(() => SessionUpdateWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => SessionUpdateManyWithWhereWithoutUserInputSchema),z.lazy(() => SessionUpdateManyWithWhereWithoutUserInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => SessionScalarWhereInputSchema),z.lazy(() => SessionScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const ProjectUpdateManyWithoutUserNestedInputSchema: z.ZodType<Prisma.ProjectUpdateManyWithoutUserNestedInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutUserInputSchema),z.lazy(() => ProjectCreateWithoutUserInputSchema).array(),z.lazy(() => ProjectUncheckedCreateWithoutUserInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ProjectCreateOrConnectWithoutUserInputSchema),z.lazy(() => ProjectCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => ProjectUpsertWithWhereUniqueWithoutUserInputSchema),z.lazy(() => ProjectUpsertWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ProjectCreateManyUserInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => ProjectWhereUniqueInputSchema),z.lazy(() => ProjectWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => ProjectWhereUniqueInputSchema),z.lazy(() => ProjectWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => ProjectWhereUniqueInputSchema),z.lazy(() => ProjectWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => ProjectWhereUniqueInputSchema),z.lazy(() => ProjectWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => ProjectUpdateWithWhereUniqueWithoutUserInputSchema),z.lazy(() => ProjectUpdateWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => ProjectUpdateManyWithWhereWithoutUserInputSchema),z.lazy(() => ProjectUpdateManyWithWhereWithoutUserInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => ProjectScalarWhereInputSchema),z.lazy(() => ProjectScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const CheckoutSessionUpdateManyWithoutUserNestedInputSchema: z.ZodType<Prisma.CheckoutSessionUpdateManyWithoutUserNestedInput> = z.object({
  create: z.union([ z.lazy(() => CheckoutSessionCreateWithoutUserInputSchema),z.lazy(() => CheckoutSessionCreateWithoutUserInputSchema).array(),z.lazy(() => CheckoutSessionUncheckedCreateWithoutUserInputSchema),z.lazy(() => CheckoutSessionUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => CheckoutSessionCreateOrConnectWithoutUserInputSchema),z.lazy(() => CheckoutSessionCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => CheckoutSessionUpsertWithWhereUniqueWithoutUserInputSchema),z.lazy(() => CheckoutSessionUpsertWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => CheckoutSessionCreateManyUserInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => CheckoutSessionWhereUniqueInputSchema),z.lazy(() => CheckoutSessionWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => CheckoutSessionWhereUniqueInputSchema),z.lazy(() => CheckoutSessionWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => CheckoutSessionWhereUniqueInputSchema),z.lazy(() => CheckoutSessionWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => CheckoutSessionWhereUniqueInputSchema),z.lazy(() => CheckoutSessionWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => CheckoutSessionUpdateWithWhereUniqueWithoutUserInputSchema),z.lazy(() => CheckoutSessionUpdateWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => CheckoutSessionUpdateManyWithWhereWithoutUserInputSchema),z.lazy(() => CheckoutSessionUpdateManyWithWhereWithoutUserInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => CheckoutSessionScalarWhereInputSchema),z.lazy(() => CheckoutSessionScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const AccountUncheckedUpdateManyWithoutUserNestedInputSchema: z.ZodType<Prisma.AccountUncheckedUpdateManyWithoutUserNestedInput> = z.object({
  create: z.union([ z.lazy(() => AccountCreateWithoutUserInputSchema),z.lazy(() => AccountCreateWithoutUserInputSchema).array(),z.lazy(() => AccountUncheckedCreateWithoutUserInputSchema),z.lazy(() => AccountUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => AccountCreateOrConnectWithoutUserInputSchema),z.lazy(() => AccountCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => AccountUpsertWithWhereUniqueWithoutUserInputSchema),z.lazy(() => AccountUpsertWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => AccountCreateManyUserInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => AccountWhereUniqueInputSchema),z.lazy(() => AccountWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => AccountWhereUniqueInputSchema),z.lazy(() => AccountWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => AccountWhereUniqueInputSchema),z.lazy(() => AccountWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => AccountWhereUniqueInputSchema),z.lazy(() => AccountWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => AccountUpdateWithWhereUniqueWithoutUserInputSchema),z.lazy(() => AccountUpdateWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => AccountUpdateManyWithWhereWithoutUserInputSchema),z.lazy(() => AccountUpdateManyWithWhereWithoutUserInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => AccountScalarWhereInputSchema),z.lazy(() => AccountScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const SessionUncheckedUpdateManyWithoutUserNestedInputSchema: z.ZodType<Prisma.SessionUncheckedUpdateManyWithoutUserNestedInput> = z.object({
  create: z.union([ z.lazy(() => SessionCreateWithoutUserInputSchema),z.lazy(() => SessionCreateWithoutUserInputSchema).array(),z.lazy(() => SessionUncheckedCreateWithoutUserInputSchema),z.lazy(() => SessionUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => SessionCreateOrConnectWithoutUserInputSchema),z.lazy(() => SessionCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => SessionUpsertWithWhereUniqueWithoutUserInputSchema),z.lazy(() => SessionUpsertWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => SessionCreateManyUserInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => SessionWhereUniqueInputSchema),z.lazy(() => SessionWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => SessionWhereUniqueInputSchema),z.lazy(() => SessionWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => SessionWhereUniqueInputSchema),z.lazy(() => SessionWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => SessionWhereUniqueInputSchema),z.lazy(() => SessionWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => SessionUpdateWithWhereUniqueWithoutUserInputSchema),z.lazy(() => SessionUpdateWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => SessionUpdateManyWithWhereWithoutUserInputSchema),z.lazy(() => SessionUpdateManyWithWhereWithoutUserInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => SessionScalarWhereInputSchema),z.lazy(() => SessionScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const ProjectUncheckedUpdateManyWithoutUserNestedInputSchema: z.ZodType<Prisma.ProjectUncheckedUpdateManyWithoutUserNestedInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutUserInputSchema),z.lazy(() => ProjectCreateWithoutUserInputSchema).array(),z.lazy(() => ProjectUncheckedCreateWithoutUserInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => ProjectCreateOrConnectWithoutUserInputSchema),z.lazy(() => ProjectCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => ProjectUpsertWithWhereUniqueWithoutUserInputSchema),z.lazy(() => ProjectUpsertWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => ProjectCreateManyUserInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => ProjectWhereUniqueInputSchema),z.lazy(() => ProjectWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => ProjectWhereUniqueInputSchema),z.lazy(() => ProjectWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => ProjectWhereUniqueInputSchema),z.lazy(() => ProjectWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => ProjectWhereUniqueInputSchema),z.lazy(() => ProjectWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => ProjectUpdateWithWhereUniqueWithoutUserInputSchema),z.lazy(() => ProjectUpdateWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => ProjectUpdateManyWithWhereWithoutUserInputSchema),z.lazy(() => ProjectUpdateManyWithWhereWithoutUserInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => ProjectScalarWhereInputSchema),z.lazy(() => ProjectScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const CheckoutSessionUncheckedUpdateManyWithoutUserNestedInputSchema: z.ZodType<Prisma.CheckoutSessionUncheckedUpdateManyWithoutUserNestedInput> = z.object({
  create: z.union([ z.lazy(() => CheckoutSessionCreateWithoutUserInputSchema),z.lazy(() => CheckoutSessionCreateWithoutUserInputSchema).array(),z.lazy(() => CheckoutSessionUncheckedCreateWithoutUserInputSchema),z.lazy(() => CheckoutSessionUncheckedCreateWithoutUserInputSchema).array() ]).optional(),
  connectOrCreate: z.union([ z.lazy(() => CheckoutSessionCreateOrConnectWithoutUserInputSchema),z.lazy(() => CheckoutSessionCreateOrConnectWithoutUserInputSchema).array() ]).optional(),
  upsert: z.union([ z.lazy(() => CheckoutSessionUpsertWithWhereUniqueWithoutUserInputSchema),z.lazy(() => CheckoutSessionUpsertWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  createMany: z.lazy(() => CheckoutSessionCreateManyUserInputEnvelopeSchema).optional(),
  set: z.union([ z.lazy(() => CheckoutSessionWhereUniqueInputSchema),z.lazy(() => CheckoutSessionWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => CheckoutSessionWhereUniqueInputSchema),z.lazy(() => CheckoutSessionWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => CheckoutSessionWhereUniqueInputSchema),z.lazy(() => CheckoutSessionWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => CheckoutSessionWhereUniqueInputSchema),z.lazy(() => CheckoutSessionWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => CheckoutSessionUpdateWithWhereUniqueWithoutUserInputSchema),z.lazy(() => CheckoutSessionUpdateWithWhereUniqueWithoutUserInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => CheckoutSessionUpdateManyWithWhereWithoutUserInputSchema),z.lazy(() => CheckoutSessionUpdateManyWithWhereWithoutUserInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => CheckoutSessionScalarWhereInputSchema),z.lazy(() => CheckoutSessionScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const UserCreateNestedOneWithoutCheckout_sessionsInputSchema: z.ZodType<Prisma.UserCreateNestedOneWithoutCheckout_sessionsInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutCheckout_sessionsInputSchema),z.lazy(() => UserUncheckedCreateWithoutCheckout_sessionsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutCheckout_sessionsInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional()
}).strict();

export const BoolFieldUpdateOperationsInputSchema: z.ZodType<Prisma.BoolFieldUpdateOperationsInput> = z.object({
  set: z.boolean().optional()
}).strict();

export const UserUpdateOneRequiredWithoutCheckout_sessionsNestedInputSchema: z.ZodType<Prisma.UserUpdateOneRequiredWithoutCheckout_sessionsNestedInput> = z.object({
  create: z.union([ z.lazy(() => UserCreateWithoutCheckout_sessionsInputSchema),z.lazy(() => UserUncheckedCreateWithoutCheckout_sessionsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => UserCreateOrConnectWithoutCheckout_sessionsInputSchema).optional(),
  upsert: z.lazy(() => UserUpsertWithoutCheckout_sessionsInputSchema).optional(),
  connect: z.lazy(() => UserWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => UserUpdateToOneWithWhereWithoutCheckout_sessionsInputSchema),z.lazy(() => UserUpdateWithoutCheckout_sessionsInputSchema),z.lazy(() => UserUncheckedUpdateWithoutCheckout_sessionsInputSchema) ]).optional(),
}).strict();

export const FileCreateNestedOneWithoutDocumentTextInputSchema: z.ZodType<Prisma.FileCreateNestedOneWithoutDocumentTextInput> = z.object({
  create: z.union([ z.lazy(() => FileCreateWithoutDocumentTextInputSchema),z.lazy(() => FileUncheckedCreateWithoutDocumentTextInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => FileCreateOrConnectWithoutDocumentTextInputSchema).optional(),
  connect: z.lazy(() => FileWhereUniqueInputSchema).optional()
}).strict();

export const ProjectCreateNestedOneWithoutDocumentTextInputSchema: z.ZodType<Prisma.ProjectCreateNestedOneWithoutDocumentTextInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutDocumentTextInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutDocumentTextInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ProjectCreateOrConnectWithoutDocumentTextInputSchema).optional(),
  connect: z.lazy(() => ProjectWhereUniqueInputSchema).optional()
}).strict();

export const TextChunkCreateNestedManyWithoutDocument_textInputSchema: z.ZodType<Prisma.TextChunkCreateNestedManyWithoutDocument_textInput> = z.object({
  connect: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const TextChunkUncheckedCreateNestedManyWithoutDocument_textInputSchema: z.ZodType<Prisma.TextChunkUncheckedCreateNestedManyWithoutDocument_textInput> = z.object({
  connect: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
}).strict();

export const NullableEnumDocumentTypeFieldUpdateOperationsInputSchema: z.ZodType<Prisma.NullableEnumDocumentTypeFieldUpdateOperationsInput> = z.object({
  set: z.lazy(() => DocumentTypeSchema).optional().nullable()
}).strict();

export const FileUpdateOneRequiredWithoutDocumentTextNestedInputSchema: z.ZodType<Prisma.FileUpdateOneRequiredWithoutDocumentTextNestedInput> = z.object({
  create: z.union([ z.lazy(() => FileCreateWithoutDocumentTextInputSchema),z.lazy(() => FileUncheckedCreateWithoutDocumentTextInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => FileCreateOrConnectWithoutDocumentTextInputSchema).optional(),
  upsert: z.lazy(() => FileUpsertWithoutDocumentTextInputSchema).optional(),
  connect: z.lazy(() => FileWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => FileUpdateToOneWithWhereWithoutDocumentTextInputSchema),z.lazy(() => FileUpdateWithoutDocumentTextInputSchema),z.lazy(() => FileUncheckedUpdateWithoutDocumentTextInputSchema) ]).optional(),
}).strict();

export const ProjectUpdateOneRequiredWithoutDocumentTextNestedInputSchema: z.ZodType<Prisma.ProjectUpdateOneRequiredWithoutDocumentTextNestedInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutDocumentTextInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutDocumentTextInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ProjectCreateOrConnectWithoutDocumentTextInputSchema).optional(),
  upsert: z.lazy(() => ProjectUpsertWithoutDocumentTextInputSchema).optional(),
  connect: z.lazy(() => ProjectWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => ProjectUpdateToOneWithWhereWithoutDocumentTextInputSchema),z.lazy(() => ProjectUpdateWithoutDocumentTextInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutDocumentTextInputSchema) ]).optional(),
}).strict();

export const TextChunkUpdateManyWithoutDocument_textNestedInputSchema: z.ZodType<Prisma.TextChunkUpdateManyWithoutDocument_textNestedInput> = z.object({
  set: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => TextChunkUpdateWithWhereUniqueWithoutDocument_textInputSchema),z.lazy(() => TextChunkUpdateWithWhereUniqueWithoutDocument_textInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => TextChunkUpdateManyWithWhereWithoutDocument_textInputSchema),z.lazy(() => TextChunkUpdateManyWithWhereWithoutDocument_textInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => TextChunkScalarWhereInputSchema),z.lazy(() => TextChunkScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const TextChunkUncheckedUpdateManyWithoutDocument_textNestedInputSchema: z.ZodType<Prisma.TextChunkUncheckedUpdateManyWithoutDocument_textNestedInput> = z.object({
  set: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  disconnect: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  delete: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  connect: z.union([ z.lazy(() => TextChunkWhereUniqueInputSchema),z.lazy(() => TextChunkWhereUniqueInputSchema).array() ]).optional(),
  update: z.union([ z.lazy(() => TextChunkUpdateWithWhereUniqueWithoutDocument_textInputSchema),z.lazy(() => TextChunkUpdateWithWhereUniqueWithoutDocument_textInputSchema).array() ]).optional(),
  updateMany: z.union([ z.lazy(() => TextChunkUpdateManyWithWhereWithoutDocument_textInputSchema),z.lazy(() => TextChunkUpdateManyWithWhereWithoutDocument_textInputSchema).array() ]).optional(),
  deleteMany: z.union([ z.lazy(() => TextChunkScalarWhereInputSchema),z.lazy(() => TextChunkScalarWhereInputSchema).array() ]).optional(),
}).strict();

export const ProjectCreateNestedOneWithoutMetaDataInputSchema: z.ZodType<Prisma.ProjectCreateNestedOneWithoutMetaDataInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutMetaDataInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutMetaDataInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ProjectCreateOrConnectWithoutMetaDataInputSchema).optional(),
  connect: z.lazy(() => ProjectWhereUniqueInputSchema).optional()
}).strict();

export const ProjectUpdateOneRequiredWithoutMetaDataNestedInputSchema: z.ZodType<Prisma.ProjectUpdateOneRequiredWithoutMetaDataNestedInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutMetaDataInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutMetaDataInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ProjectCreateOrConnectWithoutMetaDataInputSchema).optional(),
  upsert: z.lazy(() => ProjectUpsertWithoutMetaDataInputSchema).optional(),
  connect: z.lazy(() => ProjectWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => ProjectUpdateToOneWithWhereWithoutMetaDataInputSchema),z.lazy(() => ProjectUpdateWithoutMetaDataInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutMetaDataInputSchema) ]).optional(),
}).strict();

export const GenDocSectionCreatesourcesInputSchema: z.ZodType<Prisma.GenDocSectionCreatesourcesInput> = z.object({
  set: InputJsonValueSchema.array()
}).strict();

export const GenDocSectionCreatechartsInputSchema: z.ZodType<Prisma.GenDocSectionCreatechartsInput> = z.object({
  set: InputJsonValueSchema.array()
}).strict();

export const ProjectCreateNestedOneWithoutGenDocSectionsInputSchema: z.ZodType<Prisma.ProjectCreateNestedOneWithoutGenDocSectionsInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutGenDocSectionsInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutGenDocSectionsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ProjectCreateOrConnectWithoutGenDocSectionsInputSchema).optional(),
  connect: z.lazy(() => ProjectWhereUniqueInputSchema).optional()
}).strict();

export const GenDocSectionUpdatesourcesInputSchema: z.ZodType<Prisma.GenDocSectionUpdatesourcesInput> = z.object({
  set: InputJsonValueSchema.array().optional(),
  push: z.union([ InputJsonValueSchema,InputJsonValueSchema.array() ]).optional(),
}).strict();

export const GenDocSectionUpdatechartsInputSchema: z.ZodType<Prisma.GenDocSectionUpdatechartsInput> = z.object({
  set: InputJsonValueSchema.array().optional(),
  push: z.union([ InputJsonValueSchema,InputJsonValueSchema.array() ]).optional(),
}).strict();

export const ProjectUpdateOneRequiredWithoutGenDocSectionsNestedInputSchema: z.ZodType<Prisma.ProjectUpdateOneRequiredWithoutGenDocSectionsNestedInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutGenDocSectionsInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutGenDocSectionsInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ProjectCreateOrConnectWithoutGenDocSectionsInputSchema).optional(),
  upsert: z.lazy(() => ProjectUpsertWithoutGenDocSectionsInputSchema).optional(),
  connect: z.lazy(() => ProjectWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => ProjectUpdateToOneWithWhereWithoutGenDocSectionsInputSchema),z.lazy(() => ProjectUpdateWithoutGenDocSectionsInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutGenDocSectionsInputSchema) ]).optional(),
}).strict();

export const ProjectCreateNestedOneWithoutAnswersInputSchema: z.ZodType<Prisma.ProjectCreateNestedOneWithoutAnswersInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutAnswersInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutAnswersInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ProjectCreateOrConnectWithoutAnswersInputSchema).optional(),
  connect: z.lazy(() => ProjectWhereUniqueInputSchema).optional()
}).strict();

export const FloatFieldUpdateOperationsInputSchema: z.ZodType<Prisma.FloatFieldUpdateOperationsInput> = z.object({
  set: z.number().optional(),
  increment: z.number().optional(),
  decrement: z.number().optional(),
  multiply: z.number().optional(),
  divide: z.number().optional()
}).strict();

export const ProjectUpdateOneRequiredWithoutAnswersNestedInputSchema: z.ZodType<Prisma.ProjectUpdateOneRequiredWithoutAnswersNestedInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutAnswersInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutAnswersInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ProjectCreateOrConnectWithoutAnswersInputSchema).optional(),
  upsert: z.lazy(() => ProjectUpsertWithoutAnswersInputSchema).optional(),
  connect: z.lazy(() => ProjectWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => ProjectUpdateToOneWithWhereWithoutAnswersInputSchema),z.lazy(() => ProjectUpdateWithoutAnswersInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutAnswersInputSchema) ]).optional(),
}).strict();

export const FileCreateNestedOneWithoutImageInputSchema: z.ZodType<Prisma.FileCreateNestedOneWithoutImageInput> = z.object({
  create: z.union([ z.lazy(() => FileCreateWithoutImageInputSchema),z.lazy(() => FileUncheckedCreateWithoutImageInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => FileCreateOrConnectWithoutImageInputSchema).optional(),
  connect: z.lazy(() => FileWhereUniqueInputSchema).optional()
}).strict();

export const ProjectCreateNestedOneWithoutSeller_logoInputSchema: z.ZodType<Prisma.ProjectCreateNestedOneWithoutSeller_logoInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutSeller_logoInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutSeller_logoInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ProjectCreateOrConnectWithoutSeller_logoInputSchema).optional(),
  connect: z.lazy(() => ProjectWhereUniqueInputSchema).optional()
}).strict();

export const ProjectUncheckedCreateNestedOneWithoutSeller_logoInputSchema: z.ZodType<Prisma.ProjectUncheckedCreateNestedOneWithoutSeller_logoInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutSeller_logoInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutSeller_logoInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ProjectCreateOrConnectWithoutSeller_logoInputSchema).optional(),
  connect: z.lazy(() => ProjectWhereUniqueInputSchema).optional()
}).strict();

export const NullableBoolFieldUpdateOperationsInputSchema: z.ZodType<Prisma.NullableBoolFieldUpdateOperationsInput> = z.object({
  set: z.boolean().optional().nullable()
}).strict();

export const EnumImageUploadSourceFieldUpdateOperationsInputSchema: z.ZodType<Prisma.EnumImageUploadSourceFieldUpdateOperationsInput> = z.object({
  set: z.lazy(() => ImageUploadSourceSchema).optional()
}).strict();

export const FileUpdateOneRequiredWithoutImageNestedInputSchema: z.ZodType<Prisma.FileUpdateOneRequiredWithoutImageNestedInput> = z.object({
  create: z.union([ z.lazy(() => FileCreateWithoutImageInputSchema),z.lazy(() => FileUncheckedCreateWithoutImageInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => FileCreateOrConnectWithoutImageInputSchema).optional(),
  upsert: z.lazy(() => FileUpsertWithoutImageInputSchema).optional(),
  connect: z.lazy(() => FileWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => FileUpdateToOneWithWhereWithoutImageInputSchema),z.lazy(() => FileUpdateWithoutImageInputSchema),z.lazy(() => FileUncheckedUpdateWithoutImageInputSchema) ]).optional(),
}).strict();

export const ProjectUpdateOneWithoutSeller_logoNestedInputSchema: z.ZodType<Prisma.ProjectUpdateOneWithoutSeller_logoNestedInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutSeller_logoInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutSeller_logoInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ProjectCreateOrConnectWithoutSeller_logoInputSchema).optional(),
  upsert: z.lazy(() => ProjectUpsertWithoutSeller_logoInputSchema).optional(),
  disconnect: z.union([ z.boolean(),z.lazy(() => ProjectWhereInputSchema) ]).optional(),
  delete: z.union([ z.boolean(),z.lazy(() => ProjectWhereInputSchema) ]).optional(),
  connect: z.lazy(() => ProjectWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => ProjectUpdateToOneWithWhereWithoutSeller_logoInputSchema),z.lazy(() => ProjectUpdateWithoutSeller_logoInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutSeller_logoInputSchema) ]).optional(),
}).strict();

export const ProjectUncheckedUpdateOneWithoutSeller_logoNestedInputSchema: z.ZodType<Prisma.ProjectUncheckedUpdateOneWithoutSeller_logoNestedInput> = z.object({
  create: z.union([ z.lazy(() => ProjectCreateWithoutSeller_logoInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutSeller_logoInputSchema) ]).optional(),
  connectOrCreate: z.lazy(() => ProjectCreateOrConnectWithoutSeller_logoInputSchema).optional(),
  upsert: z.lazy(() => ProjectUpsertWithoutSeller_logoInputSchema).optional(),
  disconnect: z.union([ z.boolean(),z.lazy(() => ProjectWhereInputSchema) ]).optional(),
  delete: z.union([ z.boolean(),z.lazy(() => ProjectWhereInputSchema) ]).optional(),
  connect: z.lazy(() => ProjectWhereUniqueInputSchema).optional(),
  update: z.union([ z.lazy(() => ProjectUpdateToOneWithWhereWithoutSeller_logoInputSchema),z.lazy(() => ProjectUpdateWithoutSeller_logoInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutSeller_logoInputSchema) ]).optional(),
}).strict();

export const NestedIntFilterSchema: z.ZodType<Prisma.NestedIntFilter> = z.object({
  equals: z.number().optional(),
  in: z.number().array().optional(),
  notIn: z.number().array().optional(),
  lt: z.number().optional(),
  lte: z.number().optional(),
  gt: z.number().optional(),
  gte: z.number().optional(),
  not: z.union([ z.number(),z.lazy(() => NestedIntFilterSchema) ]).optional(),
}).strict();

export const NestedStringFilterSchema: z.ZodType<Prisma.NestedStringFilter> = z.object({
  equals: z.string().optional(),
  in: z.string().array().optional(),
  notIn: z.string().array().optional(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  contains: z.string().optional(),
  startsWith: z.string().optional(),
  endsWith: z.string().optional(),
  not: z.union([ z.string(),z.lazy(() => NestedStringFilterSchema) ]).optional(),
}).strict();

export const NestedEnumTextChunkTypeFilterSchema: z.ZodType<Prisma.NestedEnumTextChunkTypeFilter> = z.object({
  equals: z.lazy(() => TextChunkTypeSchema).optional(),
  in: z.lazy(() => TextChunkTypeSchema).array().optional(),
  notIn: z.lazy(() => TextChunkTypeSchema).array().optional(),
  not: z.union([ z.lazy(() => TextChunkTypeSchema),z.lazy(() => NestedEnumTextChunkTypeFilterSchema) ]).optional(),
}).strict();

export const NestedIntNullableFilterSchema: z.ZodType<Prisma.NestedIntNullableFilter> = z.object({
  equals: z.number().optional().nullable(),
  in: z.number().array().optional().nullable(),
  notIn: z.number().array().optional().nullable(),
  lt: z.number().optional(),
  lte: z.number().optional(),
  gt: z.number().optional(),
  gte: z.number().optional(),
  not: z.union([ z.number(),z.lazy(() => NestedIntNullableFilterSchema) ]).optional().nullable(),
}).strict();

export const NestedDateTimeFilterSchema: z.ZodType<Prisma.NestedDateTimeFilter> = z.object({
  equals: z.coerce.date().optional(),
  in: z.coerce.date().array().optional(),
  notIn: z.coerce.date().array().optional(),
  lt: z.coerce.date().optional(),
  lte: z.coerce.date().optional(),
  gt: z.coerce.date().optional(),
  gte: z.coerce.date().optional(),
  not: z.union([ z.coerce.date(),z.lazy(() => NestedDateTimeFilterSchema) ]).optional(),
}).strict();

export const NestedIntWithAggregatesFilterSchema: z.ZodType<Prisma.NestedIntWithAggregatesFilter> = z.object({
  equals: z.number().optional(),
  in: z.number().array().optional(),
  notIn: z.number().array().optional(),
  lt: z.number().optional(),
  lte: z.number().optional(),
  gt: z.number().optional(),
  gte: z.number().optional(),
  not: z.union([ z.number(),z.lazy(() => NestedIntWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _avg: z.lazy(() => NestedFloatFilterSchema).optional(),
  _sum: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedIntFilterSchema).optional(),
  _max: z.lazy(() => NestedIntFilterSchema).optional()
}).strict();

export const NestedFloatFilterSchema: z.ZodType<Prisma.NestedFloatFilter> = z.object({
  equals: z.number().optional(),
  in: z.number().array().optional(),
  notIn: z.number().array().optional(),
  lt: z.number().optional(),
  lte: z.number().optional(),
  gt: z.number().optional(),
  gte: z.number().optional(),
  not: z.union([ z.number(),z.lazy(() => NestedFloatFilterSchema) ]).optional(),
}).strict();

export const NestedStringWithAggregatesFilterSchema: z.ZodType<Prisma.NestedStringWithAggregatesFilter> = z.object({
  equals: z.string().optional(),
  in: z.string().array().optional(),
  notIn: z.string().array().optional(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  contains: z.string().optional(),
  startsWith: z.string().optional(),
  endsWith: z.string().optional(),
  not: z.union([ z.string(),z.lazy(() => NestedStringWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedStringFilterSchema).optional(),
  _max: z.lazy(() => NestedStringFilterSchema).optional()
}).strict();

export const NestedEnumTextChunkTypeWithAggregatesFilterSchema: z.ZodType<Prisma.NestedEnumTextChunkTypeWithAggregatesFilter> = z.object({
  equals: z.lazy(() => TextChunkTypeSchema).optional(),
  in: z.lazy(() => TextChunkTypeSchema).array().optional(),
  notIn: z.lazy(() => TextChunkTypeSchema).array().optional(),
  not: z.union([ z.lazy(() => TextChunkTypeSchema),z.lazy(() => NestedEnumTextChunkTypeWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedEnumTextChunkTypeFilterSchema).optional(),
  _max: z.lazy(() => NestedEnumTextChunkTypeFilterSchema).optional()
}).strict();

export const NestedIntNullableWithAggregatesFilterSchema: z.ZodType<Prisma.NestedIntNullableWithAggregatesFilter> = z.object({
  equals: z.number().optional().nullable(),
  in: z.number().array().optional().nullable(),
  notIn: z.number().array().optional().nullable(),
  lt: z.number().optional(),
  lte: z.number().optional(),
  gt: z.number().optional(),
  gte: z.number().optional(),
  not: z.union([ z.number(),z.lazy(() => NestedIntNullableWithAggregatesFilterSchema) ]).optional().nullable(),
  _count: z.lazy(() => NestedIntNullableFilterSchema).optional(),
  _avg: z.lazy(() => NestedFloatNullableFilterSchema).optional(),
  _sum: z.lazy(() => NestedIntNullableFilterSchema).optional(),
  _min: z.lazy(() => NestedIntNullableFilterSchema).optional(),
  _max: z.lazy(() => NestedIntNullableFilterSchema).optional()
}).strict();

export const NestedFloatNullableFilterSchema: z.ZodType<Prisma.NestedFloatNullableFilter> = z.object({
  equals: z.number().optional().nullable(),
  in: z.number().array().optional().nullable(),
  notIn: z.number().array().optional().nullable(),
  lt: z.number().optional(),
  lte: z.number().optional(),
  gt: z.number().optional(),
  gte: z.number().optional(),
  not: z.union([ z.number(),z.lazy(() => NestedFloatNullableFilterSchema) ]).optional().nullable(),
}).strict();

export const NestedDateTimeWithAggregatesFilterSchema: z.ZodType<Prisma.NestedDateTimeWithAggregatesFilter> = z.object({
  equals: z.coerce.date().optional(),
  in: z.coerce.date().array().optional(),
  notIn: z.coerce.date().array().optional(),
  lt: z.coerce.date().optional(),
  lte: z.coerce.date().optional(),
  gt: z.coerce.date().optional(),
  gte: z.coerce.date().optional(),
  not: z.union([ z.coerce.date(),z.lazy(() => NestedDateTimeWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedDateTimeFilterSchema).optional(),
  _max: z.lazy(() => NestedDateTimeFilterSchema).optional()
}).strict();

export const NestedEnumProjectStateFilterSchema: z.ZodType<Prisma.NestedEnumProjectStateFilter> = z.object({
  equals: z.lazy(() => ProjectStateSchema).optional(),
  in: z.lazy(() => ProjectStateSchema).array().optional(),
  notIn: z.lazy(() => ProjectStateSchema).array().optional(),
  not: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => NestedEnumProjectStateFilterSchema) ]).optional(),
}).strict();

export const NestedStringNullableFilterSchema: z.ZodType<Prisma.NestedStringNullableFilter> = z.object({
  equals: z.string().optional().nullable(),
  in: z.string().array().optional().nullable(),
  notIn: z.string().array().optional().nullable(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  contains: z.string().optional(),
  startsWith: z.string().optional(),
  endsWith: z.string().optional(),
  not: z.union([ z.string(),z.lazy(() => NestedStringNullableFilterSchema) ]).optional().nullable(),
}).strict();

export const NestedEnumProjectStateWithAggregatesFilterSchema: z.ZodType<Prisma.NestedEnumProjectStateWithAggregatesFilter> = z.object({
  equals: z.lazy(() => ProjectStateSchema).optional(),
  in: z.lazy(() => ProjectStateSchema).array().optional(),
  notIn: z.lazy(() => ProjectStateSchema).array().optional(),
  not: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => NestedEnumProjectStateWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedEnumProjectStateFilterSchema).optional(),
  _max: z.lazy(() => NestedEnumProjectStateFilterSchema).optional()
}).strict();

export const NestedStringNullableWithAggregatesFilterSchema: z.ZodType<Prisma.NestedStringNullableWithAggregatesFilter> = z.object({
  equals: z.string().optional().nullable(),
  in: z.string().array().optional().nullable(),
  notIn: z.string().array().optional().nullable(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  contains: z.string().optional(),
  startsWith: z.string().optional(),
  endsWith: z.string().optional(),
  not: z.union([ z.string(),z.lazy(() => NestedStringNullableWithAggregatesFilterSchema) ]).optional().nullable(),
  _count: z.lazy(() => NestedIntNullableFilterSchema).optional(),
  _min: z.lazy(() => NestedStringNullableFilterSchema).optional(),
  _max: z.lazy(() => NestedStringNullableFilterSchema).optional()
}).strict();

export const NestedUuidNullableFilterSchema: z.ZodType<Prisma.NestedUuidNullableFilter> = z.object({
  equals: z.string().optional().nullable(),
  in: z.string().array().optional().nullable(),
  notIn: z.string().array().optional().nullable(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  not: z.union([ z.string(),z.lazy(() => NestedUuidNullableFilterSchema) ]).optional().nullable(),
}).strict();

export const NestedUuidNullableWithAggregatesFilterSchema: z.ZodType<Prisma.NestedUuidNullableWithAggregatesFilter> = z.object({
  equals: z.string().optional().nullable(),
  in: z.string().array().optional().nullable(),
  notIn: z.string().array().optional().nullable(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  not: z.union([ z.string(),z.lazy(() => NestedUuidNullableWithAggregatesFilterSchema) ]).optional().nullable(),
  _count: z.lazy(() => NestedIntNullableFilterSchema).optional(),
  _min: z.lazy(() => NestedStringNullableFilterSchema).optional(),
  _max: z.lazy(() => NestedStringNullableFilterSchema).optional()
}).strict();

export const NestedJsonFilterSchema: z.ZodType<Prisma.NestedJsonFilter> = z.object({
  equals: InputJsonValueSchema.optional(),
  path: z.string().array().optional(),
  string_contains: z.string().optional(),
  string_starts_with: z.string().optional(),
  string_ends_with: z.string().optional(),
  array_contains: InputJsonValueSchema.optional().nullable(),
  array_starts_with: InputJsonValueSchema.optional().nullable(),
  array_ends_with: InputJsonValueSchema.optional().nullable(),
  lt: InputJsonValueSchema.optional(),
  lte: InputJsonValueSchema.optional(),
  gt: InputJsonValueSchema.optional(),
  gte: InputJsonValueSchema.optional(),
  not: InputJsonValueSchema.optional()
}).strict();

export const NestedDateTimeNullableFilterSchema: z.ZodType<Prisma.NestedDateTimeNullableFilter> = z.object({
  equals: z.coerce.date().optional().nullable(),
  in: z.coerce.date().array().optional().nullable(),
  notIn: z.coerce.date().array().optional().nullable(),
  lt: z.coerce.date().optional(),
  lte: z.coerce.date().optional(),
  gt: z.coerce.date().optional(),
  gte: z.coerce.date().optional(),
  not: z.union([ z.coerce.date(),z.lazy(() => NestedDateTimeNullableFilterSchema) ]).optional().nullable(),
}).strict();

export const NestedDateTimeNullableWithAggregatesFilterSchema: z.ZodType<Prisma.NestedDateTimeNullableWithAggregatesFilter> = z.object({
  equals: z.coerce.date().optional().nullable(),
  in: z.coerce.date().array().optional().nullable(),
  notIn: z.coerce.date().array().optional().nullable(),
  lt: z.coerce.date().optional(),
  lte: z.coerce.date().optional(),
  gt: z.coerce.date().optional(),
  gte: z.coerce.date().optional(),
  not: z.union([ z.coerce.date(),z.lazy(() => NestedDateTimeNullableWithAggregatesFilterSchema) ]).optional().nullable(),
  _count: z.lazy(() => NestedIntNullableFilterSchema).optional(),
  _min: z.lazy(() => NestedDateTimeNullableFilterSchema).optional(),
  _max: z.lazy(() => NestedDateTimeNullableFilterSchema).optional()
}).strict();

export const NestedBoolFilterSchema: z.ZodType<Prisma.NestedBoolFilter> = z.object({
  equals: z.boolean().optional(),
  not: z.union([ z.boolean(),z.lazy(() => NestedBoolFilterSchema) ]).optional(),
}).strict();

export const NestedBoolWithAggregatesFilterSchema: z.ZodType<Prisma.NestedBoolWithAggregatesFilter> = z.object({
  equals: z.boolean().optional(),
  not: z.union([ z.boolean(),z.lazy(() => NestedBoolWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedBoolFilterSchema).optional(),
  _max: z.lazy(() => NestedBoolFilterSchema).optional()
}).strict();

export const NestedEnumDocumentTypeNullableFilterSchema: z.ZodType<Prisma.NestedEnumDocumentTypeNullableFilter> = z.object({
  equals: z.lazy(() => DocumentTypeSchema).optional().nullable(),
  in: z.lazy(() => DocumentTypeSchema).array().optional().nullable(),
  notIn: z.lazy(() => DocumentTypeSchema).array().optional().nullable(),
  not: z.union([ z.lazy(() => DocumentTypeSchema),z.lazy(() => NestedEnumDocumentTypeNullableFilterSchema) ]).optional().nullable(),
}).strict();

export const NestedEnumDocumentTypeNullableWithAggregatesFilterSchema: z.ZodType<Prisma.NestedEnumDocumentTypeNullableWithAggregatesFilter> = z.object({
  equals: z.lazy(() => DocumentTypeSchema).optional().nullable(),
  in: z.lazy(() => DocumentTypeSchema).array().optional().nullable(),
  notIn: z.lazy(() => DocumentTypeSchema).array().optional().nullable(),
  not: z.union([ z.lazy(() => DocumentTypeSchema),z.lazy(() => NestedEnumDocumentTypeNullableWithAggregatesFilterSchema) ]).optional().nullable(),
  _count: z.lazy(() => NestedIntNullableFilterSchema).optional(),
  _min: z.lazy(() => NestedEnumDocumentTypeNullableFilterSchema).optional(),
  _max: z.lazy(() => NestedEnumDocumentTypeNullableFilterSchema).optional()
}).strict();

export const NestedJsonNullableFilterSchema: z.ZodType<Prisma.NestedJsonNullableFilter> = z.object({
  equals: InputJsonValueSchema.optional(),
  path: z.string().array().optional(),
  string_contains: z.string().optional(),
  string_starts_with: z.string().optional(),
  string_ends_with: z.string().optional(),
  array_contains: InputJsonValueSchema.optional().nullable(),
  array_starts_with: InputJsonValueSchema.optional().nullable(),
  array_ends_with: InputJsonValueSchema.optional().nullable(),
  lt: InputJsonValueSchema.optional(),
  lte: InputJsonValueSchema.optional(),
  gt: InputJsonValueSchema.optional(),
  gte: InputJsonValueSchema.optional(),
  not: InputJsonValueSchema.optional()
}).strict();

export const NestedUuidFilterSchema: z.ZodType<Prisma.NestedUuidFilter> = z.object({
  equals: z.string().optional(),
  in: z.string().array().optional(),
  notIn: z.string().array().optional(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  not: z.union([ z.string(),z.lazy(() => NestedUuidFilterSchema) ]).optional(),
}).strict();

export const NestedUuidWithAggregatesFilterSchema: z.ZodType<Prisma.NestedUuidWithAggregatesFilter> = z.object({
  equals: z.string().optional(),
  in: z.string().array().optional(),
  notIn: z.string().array().optional(),
  lt: z.string().optional(),
  lte: z.string().optional(),
  gt: z.string().optional(),
  gte: z.string().optional(),
  not: z.union([ z.string(),z.lazy(() => NestedUuidWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedStringFilterSchema).optional(),
  _max: z.lazy(() => NestedStringFilterSchema).optional()
}).strict();

export const NestedFloatWithAggregatesFilterSchema: z.ZodType<Prisma.NestedFloatWithAggregatesFilter> = z.object({
  equals: z.number().optional(),
  in: z.number().array().optional(),
  notIn: z.number().array().optional(),
  lt: z.number().optional(),
  lte: z.number().optional(),
  gt: z.number().optional(),
  gte: z.number().optional(),
  not: z.union([ z.number(),z.lazy(() => NestedFloatWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _avg: z.lazy(() => NestedFloatFilterSchema).optional(),
  _sum: z.lazy(() => NestedFloatFilterSchema).optional(),
  _min: z.lazy(() => NestedFloatFilterSchema).optional(),
  _max: z.lazy(() => NestedFloatFilterSchema).optional()
}).strict();

export const NestedBoolNullableFilterSchema: z.ZodType<Prisma.NestedBoolNullableFilter> = z.object({
  equals: z.boolean().optional().nullable(),
  not: z.union([ z.boolean(),z.lazy(() => NestedBoolNullableFilterSchema) ]).optional().nullable(),
}).strict();

export const NestedEnumImageUploadSourceFilterSchema: z.ZodType<Prisma.NestedEnumImageUploadSourceFilter> = z.object({
  equals: z.lazy(() => ImageUploadSourceSchema).optional(),
  in: z.lazy(() => ImageUploadSourceSchema).array().optional(),
  notIn: z.lazy(() => ImageUploadSourceSchema).array().optional(),
  not: z.union([ z.lazy(() => ImageUploadSourceSchema),z.lazy(() => NestedEnumImageUploadSourceFilterSchema) ]).optional(),
}).strict();

export const NestedBoolNullableWithAggregatesFilterSchema: z.ZodType<Prisma.NestedBoolNullableWithAggregatesFilter> = z.object({
  equals: z.boolean().optional().nullable(),
  not: z.union([ z.boolean(),z.lazy(() => NestedBoolNullableWithAggregatesFilterSchema) ]).optional().nullable(),
  _count: z.lazy(() => NestedIntNullableFilterSchema).optional(),
  _min: z.lazy(() => NestedBoolNullableFilterSchema).optional(),
  _max: z.lazy(() => NestedBoolNullableFilterSchema).optional()
}).strict();

export const NestedEnumImageUploadSourceWithAggregatesFilterSchema: z.ZodType<Prisma.NestedEnumImageUploadSourceWithAggregatesFilter> = z.object({
  equals: z.lazy(() => ImageUploadSourceSchema).optional(),
  in: z.lazy(() => ImageUploadSourceSchema).array().optional(),
  notIn: z.lazy(() => ImageUploadSourceSchema).array().optional(),
  not: z.union([ z.lazy(() => ImageUploadSourceSchema),z.lazy(() => NestedEnumImageUploadSourceWithAggregatesFilterSchema) ]).optional(),
  _count: z.lazy(() => NestedIntFilterSchema).optional(),
  _min: z.lazy(() => NestedEnumImageUploadSourceFilterSchema).optional(),
  _max: z.lazy(() => NestedEnumImageUploadSourceFilterSchema).optional()
}).strict();

export const DocumentTextCreateWithoutChunksInputSchema: z.ZodType<Prisma.DocumentTextCreateWithoutChunksInput> = z.object({
  type: z.string(),
  page_number: z.number().int().optional(),
  text: z.string(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.number().int().optional().nullable(),
  document_type: z.lazy(() => DocumentTypeSchema).optional().nullable(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  file: z.lazy(() => FileCreateNestedOneWithoutDocumentTextInputSchema),
  project: z.lazy(() => ProjectCreateNestedOneWithoutDocumentTextInputSchema)
}).strict();

export const DocumentTextUncheckedCreateWithoutChunksInputSchema: z.ZodType<Prisma.DocumentTextUncheckedCreateWithoutChunksInput> = z.object({
  id: z.number().int().optional(),
  type: z.string(),
  page_number: z.number().int().optional(),
  file_id: z.number().int(),
  project_id: z.number().int(),
  text: z.string(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.number().int().optional().nullable(),
  document_type: z.lazy(() => DocumentTypeSchema).optional().nullable(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const DocumentTextCreateOrConnectWithoutChunksInputSchema: z.ZodType<Prisma.DocumentTextCreateOrConnectWithoutChunksInput> = z.object({
  where: z.lazy(() => DocumentTextWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => DocumentTextCreateWithoutChunksInputSchema),z.lazy(() => DocumentTextUncheckedCreateWithoutChunksInputSchema) ]),
}).strict();

export const DocumentTextUpsertWithoutChunksInputSchema: z.ZodType<Prisma.DocumentTextUpsertWithoutChunksInput> = z.object({
  update: z.union([ z.lazy(() => DocumentTextUpdateWithoutChunksInputSchema),z.lazy(() => DocumentTextUncheckedUpdateWithoutChunksInputSchema) ]),
  create: z.union([ z.lazy(() => DocumentTextCreateWithoutChunksInputSchema),z.lazy(() => DocumentTextUncheckedCreateWithoutChunksInputSchema) ]),
  where: z.lazy(() => DocumentTextWhereInputSchema).optional()
}).strict();

export const DocumentTextUpdateToOneWithWhereWithoutChunksInputSchema: z.ZodType<Prisma.DocumentTextUpdateToOneWithWhereWithoutChunksInput> = z.object({
  where: z.lazy(() => DocumentTextWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => DocumentTextUpdateWithoutChunksInputSchema),z.lazy(() => DocumentTextUncheckedUpdateWithoutChunksInputSchema) ]),
}).strict();

export const DocumentTextUpdateWithoutChunksInputSchema: z.ZodType<Prisma.DocumentTextUpdateWithoutChunksInput> = z.object({
  type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  page_number: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  document_type: z.union([ z.lazy(() => DocumentTypeSchema),z.lazy(() => NullableEnumDocumentTypeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  file: z.lazy(() => FileUpdateOneRequiredWithoutDocumentTextNestedInputSchema).optional(),
  project: z.lazy(() => ProjectUpdateOneRequiredWithoutDocumentTextNestedInputSchema).optional()
}).strict();

export const DocumentTextUncheckedUpdateWithoutChunksInputSchema: z.ZodType<Prisma.DocumentTextUncheckedUpdateWithoutChunksInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  page_number: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  file_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  document_type: z.union([ z.lazy(() => DocumentTypeSchema),z.lazy(() => NullableEnumDocumentTypeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const FileCreateWithoutChunksInputSchema: z.ZodType<Prisma.FileCreateWithoutChunksInput> = z.object({
  name: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int(),
  sharepoint_id: z.string(),
  source_file_id: z.number().int().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  project: z.lazy(() => ProjectCreateNestedOneWithoutFileInputSchema),
  folder: z.lazy(() => FolderCreateNestedOneWithoutFilesInputSchema),
  documentText: z.lazy(() => DocumentTextCreateNestedManyWithoutFileInputSchema).optional(),
  image: z.lazy(() => ImageCreateNestedManyWithoutFileInputSchema).optional()
}).strict();

export const FileUncheckedCreateWithoutChunksInputSchema: z.ZodType<Prisma.FileUncheckedCreateWithoutChunksInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int(),
  sharepoint_id: z.string(),
  project_id: z.number().int(),
  folder_id: z.number().int(),
  source_file_id: z.number().int().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  documentText: z.lazy(() => DocumentTextUncheckedCreateNestedManyWithoutFileInputSchema).optional(),
  image: z.lazy(() => ImageUncheckedCreateNestedManyWithoutFileInputSchema).optional()
}).strict();

export const FileCreateOrConnectWithoutChunksInputSchema: z.ZodType<Prisma.FileCreateOrConnectWithoutChunksInput> = z.object({
  where: z.lazy(() => FileWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => FileCreateWithoutChunksInputSchema),z.lazy(() => FileUncheckedCreateWithoutChunksInputSchema) ]),
}).strict();

export const FileUpsertWithoutChunksInputSchema: z.ZodType<Prisma.FileUpsertWithoutChunksInput> = z.object({
  update: z.union([ z.lazy(() => FileUpdateWithoutChunksInputSchema),z.lazy(() => FileUncheckedUpdateWithoutChunksInputSchema) ]),
  create: z.union([ z.lazy(() => FileCreateWithoutChunksInputSchema),z.lazy(() => FileUncheckedCreateWithoutChunksInputSchema) ]),
  where: z.lazy(() => FileWhereInputSchema).optional()
}).strict();

export const FileUpdateToOneWithWhereWithoutChunksInputSchema: z.ZodType<Prisma.FileUpdateToOneWithWhereWithoutChunksInput> = z.object({
  where: z.lazy(() => FileWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => FileUpdateWithoutChunksInputSchema),z.lazy(() => FileUncheckedUpdateWithoutChunksInputSchema) ]),
}).strict();

export const FileUpdateWithoutChunksInputSchema: z.ZodType<Prisma.FileUpdateWithoutChunksInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  mime_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  size_bytes: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  source_file_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  project: z.lazy(() => ProjectUpdateOneRequiredWithoutFileNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUpdateOneRequiredWithoutFilesNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUpdateManyWithoutFileNestedInputSchema).optional(),
  image: z.lazy(() => ImageUpdateManyWithoutFileNestedInputSchema).optional()
}).strict();

export const FileUncheckedUpdateWithoutChunksInputSchema: z.ZodType<Prisma.FileUncheckedUpdateWithoutChunksInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  mime_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  size_bytes: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  folder_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  source_file_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  documentText: z.lazy(() => DocumentTextUncheckedUpdateManyWithoutFileNestedInputSchema).optional(),
  image: z.lazy(() => ImageUncheckedUpdateManyWithoutFileNestedInputSchema).optional()
}).strict();

export const ProjectCreateWithoutText_chunkInputSchema: z.ZodType<Prisma.ProjectCreateWithoutText_chunkInput> = z.object({
  name: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  user: z.lazy(() => UserCreateNestedOneWithoutProjectsInputSchema),
  seller_logo: z.lazy(() => ImageCreateNestedOneWithoutLogo_for_projectInputSchema).optional(),
  folder: z.lazy(() => FolderCreateNestedManyWithoutProjectInputSchema).optional(),
  file: z.lazy(() => FileCreateNestedManyWithoutProjectInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextCreateNestedManyWithoutProjectInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionCreateNestedManyWithoutProjectInputSchema).optional(),
  metaData: z.lazy(() => MetaDataCreateNestedManyWithoutProjectInputSchema).optional(),
  answers: z.lazy(() => AnswerCreateNestedManyWithoutProjectInputSchema).optional()
}).strict();

export const ProjectUncheckedCreateWithoutText_chunkInputSchema: z.ZodType<Prisma.ProjectUncheckedCreateWithoutText_chunkInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  user_id: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  seller_logo_id: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  folder: z.lazy(() => FolderUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  file: z.lazy(() => FileUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  answers: z.lazy(() => AnswerUncheckedCreateNestedManyWithoutProjectInputSchema).optional()
}).strict();

export const ProjectCreateOrConnectWithoutText_chunkInputSchema: z.ZodType<Prisma.ProjectCreateOrConnectWithoutText_chunkInput> = z.object({
  where: z.lazy(() => ProjectWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ProjectCreateWithoutText_chunkInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutText_chunkInputSchema) ]),
}).strict();

export const ProjectUpsertWithoutText_chunkInputSchema: z.ZodType<Prisma.ProjectUpsertWithoutText_chunkInput> = z.object({
  update: z.union([ z.lazy(() => ProjectUpdateWithoutText_chunkInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutText_chunkInputSchema) ]),
  create: z.union([ z.lazy(() => ProjectCreateWithoutText_chunkInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutText_chunkInputSchema) ]),
  where: z.lazy(() => ProjectWhereInputSchema).optional()
}).strict();

export const ProjectUpdateToOneWithWhereWithoutText_chunkInputSchema: z.ZodType<Prisma.ProjectUpdateToOneWithWhereWithoutText_chunkInput> = z.object({
  where: z.lazy(() => ProjectWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => ProjectUpdateWithoutText_chunkInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutText_chunkInputSchema) ]),
}).strict();

export const ProjectUpdateWithoutText_chunkInputSchema: z.ZodType<Prisma.ProjectUpdateWithoutText_chunkInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  user: z.lazy(() => UserUpdateOneRequiredWithoutProjectsNestedInputSchema).optional(),
  seller_logo: z.lazy(() => ImageUpdateOneWithoutLogo_for_projectNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUpdateManyWithoutProjectNestedInputSchema).optional(),
  file: z.lazy(() => FileUpdateManyWithoutProjectNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUpdateManyWithoutProjectNestedInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUpdateManyWithoutProjectNestedInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUpdateManyWithoutProjectNestedInputSchema).optional(),
  answers: z.lazy(() => AnswerUpdateManyWithoutProjectNestedInputSchema).optional()
}).strict();

export const ProjectUncheckedUpdateWithoutText_chunkInputSchema: z.ZodType<Prisma.ProjectUncheckedUpdateWithoutText_chunkInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  user_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  seller_logo_id: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  folder: z.lazy(() => FolderUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  file: z.lazy(() => FileUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  answers: z.lazy(() => AnswerUncheckedUpdateManyWithoutProjectNestedInputSchema).optional()
}).strict();

export const UserCreateWithoutProjectsInputSchema: z.ZodType<Prisma.UserCreateWithoutProjectsInput> = z.object({
  id: z.string().cuid().optional(),
  name: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  emailVerified: z.coerce.date().optional().nullable(),
  image: z.string().optional().nullable(),
  credits: z.number().int().optional(),
  phone_number: z.string().optional().nullable(),
  office_address: z.string().optional().nullable(),
  office_city: z.string().optional().nullable(),
  office_state: z.string().optional().nullable(),
  office_zip: z.string().optional().nullable(),
  business_website: z.string().optional().nullable(),
  cim_cover_email: z.string().optional().nullable(),
  accounts: z.lazy(() => AccountCreateNestedManyWithoutUserInputSchema).optional(),
  sessions: z.lazy(() => SessionCreateNestedManyWithoutUserInputSchema).optional(),
  checkout_sessions: z.lazy(() => CheckoutSessionCreateNestedManyWithoutUserInputSchema).optional()
}).strict();

export const UserUncheckedCreateWithoutProjectsInputSchema: z.ZodType<Prisma.UserUncheckedCreateWithoutProjectsInput> = z.object({
  id: z.string().cuid().optional(),
  name: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  emailVerified: z.coerce.date().optional().nullable(),
  image: z.string().optional().nullable(),
  credits: z.number().int().optional(),
  phone_number: z.string().optional().nullable(),
  office_address: z.string().optional().nullable(),
  office_city: z.string().optional().nullable(),
  office_state: z.string().optional().nullable(),
  office_zip: z.string().optional().nullable(),
  business_website: z.string().optional().nullable(),
  cim_cover_email: z.string().optional().nullable(),
  accounts: z.lazy(() => AccountUncheckedCreateNestedManyWithoutUserInputSchema).optional(),
  sessions: z.lazy(() => SessionUncheckedCreateNestedManyWithoutUserInputSchema).optional(),
  checkout_sessions: z.lazy(() => CheckoutSessionUncheckedCreateNestedManyWithoutUserInputSchema).optional()
}).strict();

export const UserCreateOrConnectWithoutProjectsInputSchema: z.ZodType<Prisma.UserCreateOrConnectWithoutProjectsInput> = z.object({
  where: z.lazy(() => UserWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => UserCreateWithoutProjectsInputSchema),z.lazy(() => UserUncheckedCreateWithoutProjectsInputSchema) ]),
}).strict();

export const ImageCreateWithoutLogo_for_projectInputSchema: z.ZodType<Prisma.ImageCreateWithoutLogo_for_projectInput> = z.object({
  id: z.string().cuid().optional(),
  width: z.number().int(),
  height: z.number().int(),
  is_photo: z.boolean().optional().nullable(),
  image_category: z.string().optional().nullable(),
  upload_source: z.lazy(() => ImageUploadSourceSchema),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  file: z.lazy(() => FileCreateNestedOneWithoutImageInputSchema)
}).strict();

export const ImageUncheckedCreateWithoutLogo_for_projectInputSchema: z.ZodType<Prisma.ImageUncheckedCreateWithoutLogo_for_projectInput> = z.object({
  id: z.string().cuid().optional(),
  file_id: z.number().int(),
  width: z.number().int(),
  height: z.number().int(),
  is_photo: z.boolean().optional().nullable(),
  image_category: z.string().optional().nullable(),
  upload_source: z.lazy(() => ImageUploadSourceSchema),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const ImageCreateOrConnectWithoutLogo_for_projectInputSchema: z.ZodType<Prisma.ImageCreateOrConnectWithoutLogo_for_projectInput> = z.object({
  where: z.lazy(() => ImageWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ImageCreateWithoutLogo_for_projectInputSchema),z.lazy(() => ImageUncheckedCreateWithoutLogo_for_projectInputSchema) ]),
}).strict();

export const FolderCreateWithoutProjectInputSchema: z.ZodType<Prisma.FolderCreateWithoutProjectInput> = z.object({
  name: z.string(),
  sharepoint_id: z.string(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  files: z.lazy(() => FileCreateNestedManyWithoutFolderInputSchema).optional(),
  folders: z.lazy(() => FolderCreateNestedManyWithoutParentInputSchema).optional(),
  parent: z.lazy(() => FolderCreateNestedOneWithoutFoldersInputSchema).optional()
}).strict();

export const FolderUncheckedCreateWithoutProjectInputSchema: z.ZodType<Prisma.FolderUncheckedCreateWithoutProjectInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  parent_id: z.number().int().optional().nullable(),
  sharepoint_id: z.string(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  files: z.lazy(() => FileUncheckedCreateNestedManyWithoutFolderInputSchema).optional(),
  folders: z.lazy(() => FolderUncheckedCreateNestedManyWithoutParentInputSchema).optional()
}).strict();

export const FolderCreateOrConnectWithoutProjectInputSchema: z.ZodType<Prisma.FolderCreateOrConnectWithoutProjectInput> = z.object({
  where: z.lazy(() => FolderWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => FolderCreateWithoutProjectInputSchema),z.lazy(() => FolderUncheckedCreateWithoutProjectInputSchema) ]),
}).strict();

export const FolderCreateManyProjectInputEnvelopeSchema: z.ZodType<Prisma.FolderCreateManyProjectInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => FolderCreateManyProjectInputSchema),z.lazy(() => FolderCreateManyProjectInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const FileCreateWithoutProjectInputSchema: z.ZodType<Prisma.FileCreateWithoutProjectInput> = z.object({
  name: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int(),
  sharepoint_id: z.string(),
  source_file_id: z.number().int().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  folder: z.lazy(() => FolderCreateNestedOneWithoutFilesInputSchema),
  chunks: z.lazy(() => TextChunkCreateNestedManyWithoutFileInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextCreateNestedManyWithoutFileInputSchema).optional(),
  image: z.lazy(() => ImageCreateNestedManyWithoutFileInputSchema).optional()
}).strict();

export const FileUncheckedCreateWithoutProjectInputSchema: z.ZodType<Prisma.FileUncheckedCreateWithoutProjectInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int(),
  sharepoint_id: z.string(),
  folder_id: z.number().int(),
  source_file_id: z.number().int().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  chunks: z.lazy(() => TextChunkUncheckedCreateNestedManyWithoutFileInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedCreateNestedManyWithoutFileInputSchema).optional(),
  image: z.lazy(() => ImageUncheckedCreateNestedManyWithoutFileInputSchema).optional()
}).strict();

export const FileCreateOrConnectWithoutProjectInputSchema: z.ZodType<Prisma.FileCreateOrConnectWithoutProjectInput> = z.object({
  where: z.lazy(() => FileWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => FileCreateWithoutProjectInputSchema),z.lazy(() => FileUncheckedCreateWithoutProjectInputSchema) ]),
}).strict();

export const FileCreateManyProjectInputEnvelopeSchema: z.ZodType<Prisma.FileCreateManyProjectInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => FileCreateManyProjectInputSchema),z.lazy(() => FileCreateManyProjectInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const DocumentTextCreateWithoutProjectInputSchema: z.ZodType<Prisma.DocumentTextCreateWithoutProjectInput> = z.object({
  type: z.string(),
  page_number: z.number().int().optional(),
  text: z.string(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.number().int().optional().nullable(),
  document_type: z.lazy(() => DocumentTypeSchema).optional().nullable(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  file: z.lazy(() => FileCreateNestedOneWithoutDocumentTextInputSchema),
  chunks: z.lazy(() => TextChunkCreateNestedManyWithoutDocument_textInputSchema).optional()
}).strict();

export const DocumentTextUncheckedCreateWithoutProjectInputSchema: z.ZodType<Prisma.DocumentTextUncheckedCreateWithoutProjectInput> = z.object({
  id: z.number().int().optional(),
  type: z.string(),
  page_number: z.number().int().optional(),
  file_id: z.number().int(),
  text: z.string(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.number().int().optional().nullable(),
  document_type: z.lazy(() => DocumentTypeSchema).optional().nullable(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  chunks: z.lazy(() => TextChunkUncheckedCreateNestedManyWithoutDocument_textInputSchema).optional()
}).strict();

export const DocumentTextCreateOrConnectWithoutProjectInputSchema: z.ZodType<Prisma.DocumentTextCreateOrConnectWithoutProjectInput> = z.object({
  where: z.lazy(() => DocumentTextWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => DocumentTextCreateWithoutProjectInputSchema),z.lazy(() => DocumentTextUncheckedCreateWithoutProjectInputSchema) ]),
}).strict();

export const DocumentTextCreateManyProjectInputEnvelopeSchema: z.ZodType<Prisma.DocumentTextCreateManyProjectInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => DocumentTextCreateManyProjectInputSchema),z.lazy(() => DocumentTextCreateManyProjectInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const GenDocSectionCreateWithoutProjectInputSchema: z.ZodType<Prisma.GenDocSectionCreateWithoutProjectInput> = z.object({
  sort_order: z.number().int(),
  title: z.string(),
  narrative: z.string(),
  sources: z.union([ z.lazy(() => GenDocSectionCreatesourcesInputSchema),InputJsonValueSchema.array() ]).optional(),
  charts: z.union([ z.lazy(() => GenDocSectionCreatechartsInputSchema),InputJsonValueSchema.array() ]).optional(),
  markdown_content: z.string().optional().nullable(),
  structured_content: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const GenDocSectionUncheckedCreateWithoutProjectInputSchema: z.ZodType<Prisma.GenDocSectionUncheckedCreateWithoutProjectInput> = z.object({
  id: z.number().int().optional(),
  sort_order: z.number().int(),
  title: z.string(),
  narrative: z.string(),
  sources: z.union([ z.lazy(() => GenDocSectionCreatesourcesInputSchema),InputJsonValueSchema.array() ]).optional(),
  charts: z.union([ z.lazy(() => GenDocSectionCreatechartsInputSchema),InputJsonValueSchema.array() ]).optional(),
  markdown_content: z.string().optional().nullable(),
  structured_content: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const GenDocSectionCreateOrConnectWithoutProjectInputSchema: z.ZodType<Prisma.GenDocSectionCreateOrConnectWithoutProjectInput> = z.object({
  where: z.lazy(() => GenDocSectionWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => GenDocSectionCreateWithoutProjectInputSchema),z.lazy(() => GenDocSectionUncheckedCreateWithoutProjectInputSchema) ]),
}).strict();

export const GenDocSectionCreateManyProjectInputEnvelopeSchema: z.ZodType<Prisma.GenDocSectionCreateManyProjectInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => GenDocSectionCreateManyProjectInputSchema),z.lazy(() => GenDocSectionCreateManyProjectInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const MetaDataCreateWithoutProjectInputSchema: z.ZodType<Prisma.MetaDataCreateWithoutProjectInput> = z.object({
  key: z.string(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const MetaDataUncheckedCreateWithoutProjectInputSchema: z.ZodType<Prisma.MetaDataUncheckedCreateWithoutProjectInput> = z.object({
  key: z.string(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const MetaDataCreateOrConnectWithoutProjectInputSchema: z.ZodType<Prisma.MetaDataCreateOrConnectWithoutProjectInput> = z.object({
  where: z.lazy(() => MetaDataWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => MetaDataCreateWithoutProjectInputSchema),z.lazy(() => MetaDataUncheckedCreateWithoutProjectInputSchema) ]),
}).strict();

export const MetaDataCreateManyProjectInputEnvelopeSchema: z.ZodType<Prisma.MetaDataCreateManyProjectInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => MetaDataCreateManyProjectInputSchema),z.lazy(() => MetaDataCreateManyProjectInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const AnswerCreateWithoutProjectInputSchema: z.ZodType<Prisma.AnswerCreateWithoutProjectInput> = z.object({
  question_key: z.string(),
  section: z.string(),
  rephrased_question: z.string(),
  answer_type: z.string(),
  distance_to_original_question: z.number(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const AnswerUncheckedCreateWithoutProjectInputSchema: z.ZodType<Prisma.AnswerUncheckedCreateWithoutProjectInput> = z.object({
  answer_id: z.number().int().optional(),
  question_key: z.string(),
  section: z.string(),
  rephrased_question: z.string(),
  answer_type: z.string(),
  distance_to_original_question: z.number(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const AnswerCreateOrConnectWithoutProjectInputSchema: z.ZodType<Prisma.AnswerCreateOrConnectWithoutProjectInput> = z.object({
  where: z.lazy(() => AnswerWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => AnswerCreateWithoutProjectInputSchema),z.lazy(() => AnswerUncheckedCreateWithoutProjectInputSchema) ]),
}).strict();

export const AnswerCreateManyProjectInputEnvelopeSchema: z.ZodType<Prisma.AnswerCreateManyProjectInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => AnswerCreateManyProjectInputSchema),z.lazy(() => AnswerCreateManyProjectInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const UserUpsertWithoutProjectsInputSchema: z.ZodType<Prisma.UserUpsertWithoutProjectsInput> = z.object({
  update: z.union([ z.lazy(() => UserUpdateWithoutProjectsInputSchema),z.lazy(() => UserUncheckedUpdateWithoutProjectsInputSchema) ]),
  create: z.union([ z.lazy(() => UserCreateWithoutProjectsInputSchema),z.lazy(() => UserUncheckedCreateWithoutProjectsInputSchema) ]),
  where: z.lazy(() => UserWhereInputSchema).optional()
}).strict();

export const UserUpdateToOneWithWhereWithoutProjectsInputSchema: z.ZodType<Prisma.UserUpdateToOneWithWhereWithoutProjectsInput> = z.object({
  where: z.lazy(() => UserWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => UserUpdateWithoutProjectsInputSchema),z.lazy(() => UserUncheckedUpdateWithoutProjectsInputSchema) ]),
}).strict();

export const UserUpdateWithoutProjectsInputSchema: z.ZodType<Prisma.UserUpdateWithoutProjectsInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  emailVerified: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  credits: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  phone_number: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_address: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_city: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_state: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_zip: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  business_website: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  cim_cover_email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  accounts: z.lazy(() => AccountUpdateManyWithoutUserNestedInputSchema).optional(),
  sessions: z.lazy(() => SessionUpdateManyWithoutUserNestedInputSchema).optional(),
  checkout_sessions: z.lazy(() => CheckoutSessionUpdateManyWithoutUserNestedInputSchema).optional()
}).strict();

export const UserUncheckedUpdateWithoutProjectsInputSchema: z.ZodType<Prisma.UserUncheckedUpdateWithoutProjectsInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  emailVerified: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  credits: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  phone_number: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_address: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_city: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_state: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_zip: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  business_website: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  cim_cover_email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  accounts: z.lazy(() => AccountUncheckedUpdateManyWithoutUserNestedInputSchema).optional(),
  sessions: z.lazy(() => SessionUncheckedUpdateManyWithoutUserNestedInputSchema).optional(),
  checkout_sessions: z.lazy(() => CheckoutSessionUncheckedUpdateManyWithoutUserNestedInputSchema).optional()
}).strict();

export const ImageUpsertWithoutLogo_for_projectInputSchema: z.ZodType<Prisma.ImageUpsertWithoutLogo_for_projectInput> = z.object({
  update: z.union([ z.lazy(() => ImageUpdateWithoutLogo_for_projectInputSchema),z.lazy(() => ImageUncheckedUpdateWithoutLogo_for_projectInputSchema) ]),
  create: z.union([ z.lazy(() => ImageCreateWithoutLogo_for_projectInputSchema),z.lazy(() => ImageUncheckedCreateWithoutLogo_for_projectInputSchema) ]),
  where: z.lazy(() => ImageWhereInputSchema).optional()
}).strict();

export const ImageUpdateToOneWithWhereWithoutLogo_for_projectInputSchema: z.ZodType<Prisma.ImageUpdateToOneWithWhereWithoutLogo_for_projectInput> = z.object({
  where: z.lazy(() => ImageWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => ImageUpdateWithoutLogo_for_projectInputSchema),z.lazy(() => ImageUncheckedUpdateWithoutLogo_for_projectInputSchema) ]),
}).strict();

export const ImageUpdateWithoutLogo_for_projectInputSchema: z.ZodType<Prisma.ImageUpdateWithoutLogo_for_projectInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  width: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  height: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  is_photo: z.union([ z.boolean(),z.lazy(() => NullableBoolFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image_category: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  upload_source: z.union([ z.lazy(() => ImageUploadSourceSchema),z.lazy(() => EnumImageUploadSourceFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  file: z.lazy(() => FileUpdateOneRequiredWithoutImageNestedInputSchema).optional()
}).strict();

export const ImageUncheckedUpdateWithoutLogo_for_projectInputSchema: z.ZodType<Prisma.ImageUncheckedUpdateWithoutLogo_for_projectInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  file_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  width: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  height: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  is_photo: z.union([ z.boolean(),z.lazy(() => NullableBoolFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image_category: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  upload_source: z.union([ z.lazy(() => ImageUploadSourceSchema),z.lazy(() => EnumImageUploadSourceFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const TextChunkUpdateWithWhereUniqueWithoutProjectInputSchema: z.ZodType<Prisma.TextChunkUpdateWithWhereUniqueWithoutProjectInput> = z.object({
  where: z.lazy(() => TextChunkWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => TextChunkUpdateWithoutProjectInputSchema),z.lazy(() => TextChunkUncheckedUpdateWithoutProjectInputSchema) ]),
}).strict();

export const TextChunkUpdateManyWithWhereWithoutProjectInputSchema: z.ZodType<Prisma.TextChunkUpdateManyWithWhereWithoutProjectInput> = z.object({
  where: z.lazy(() => TextChunkScalarWhereInputSchema),
  data: z.union([ z.lazy(() => TextChunkUpdateManyMutationInputSchema),z.lazy(() => TextChunkUncheckedUpdateManyWithoutProjectInputSchema) ]),
}).strict();

export const TextChunkScalarWhereInputSchema: z.ZodType<Prisma.TextChunkScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => TextChunkScalarWhereInputSchema),z.lazy(() => TextChunkScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => TextChunkScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => TextChunkScalarWhereInputSchema),z.lazy(() => TextChunkScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  text: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  type: z.union([ z.lazy(() => EnumTextChunkTypeFilterSchema),z.lazy(() => TextChunkTypeSchema) ]).optional(),
  document_text_id: z.union([ z.lazy(() => IntNullableFilterSchema),z.number() ]).optional().nullable(),
  file_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const FolderUpsertWithWhereUniqueWithoutProjectInputSchema: z.ZodType<Prisma.FolderUpsertWithWhereUniqueWithoutProjectInput> = z.object({
  where: z.lazy(() => FolderWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => FolderUpdateWithoutProjectInputSchema),z.lazy(() => FolderUncheckedUpdateWithoutProjectInputSchema) ]),
  create: z.union([ z.lazy(() => FolderCreateWithoutProjectInputSchema),z.lazy(() => FolderUncheckedCreateWithoutProjectInputSchema) ]),
}).strict();

export const FolderUpdateWithWhereUniqueWithoutProjectInputSchema: z.ZodType<Prisma.FolderUpdateWithWhereUniqueWithoutProjectInput> = z.object({
  where: z.lazy(() => FolderWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => FolderUpdateWithoutProjectInputSchema),z.lazy(() => FolderUncheckedUpdateWithoutProjectInputSchema) ]),
}).strict();

export const FolderUpdateManyWithWhereWithoutProjectInputSchema: z.ZodType<Prisma.FolderUpdateManyWithWhereWithoutProjectInput> = z.object({
  where: z.lazy(() => FolderScalarWhereInputSchema),
  data: z.union([ z.lazy(() => FolderUpdateManyMutationInputSchema),z.lazy(() => FolderUncheckedUpdateManyWithoutProjectInputSchema) ]),
}).strict();

export const FolderScalarWhereInputSchema: z.ZodType<Prisma.FolderScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => FolderScalarWhereInputSchema),z.lazy(() => FolderScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => FolderScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => FolderScalarWhereInputSchema),z.lazy(() => FolderScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  name: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  parent_id: z.union([ z.lazy(() => IntNullableFilterSchema),z.number() ]).optional().nullable(),
  sharepoint_id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const FileUpsertWithWhereUniqueWithoutProjectInputSchema: z.ZodType<Prisma.FileUpsertWithWhereUniqueWithoutProjectInput> = z.object({
  where: z.lazy(() => FileWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => FileUpdateWithoutProjectInputSchema),z.lazy(() => FileUncheckedUpdateWithoutProjectInputSchema) ]),
  create: z.union([ z.lazy(() => FileCreateWithoutProjectInputSchema),z.lazy(() => FileUncheckedCreateWithoutProjectInputSchema) ]),
}).strict();

export const FileUpdateWithWhereUniqueWithoutProjectInputSchema: z.ZodType<Prisma.FileUpdateWithWhereUniqueWithoutProjectInput> = z.object({
  where: z.lazy(() => FileWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => FileUpdateWithoutProjectInputSchema),z.lazy(() => FileUncheckedUpdateWithoutProjectInputSchema) ]),
}).strict();

export const FileUpdateManyWithWhereWithoutProjectInputSchema: z.ZodType<Prisma.FileUpdateManyWithWhereWithoutProjectInput> = z.object({
  where: z.lazy(() => FileScalarWhereInputSchema),
  data: z.union([ z.lazy(() => FileUpdateManyMutationInputSchema),z.lazy(() => FileUncheckedUpdateManyWithoutProjectInputSchema) ]),
}).strict();

export const FileScalarWhereInputSchema: z.ZodType<Prisma.FileScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => FileScalarWhereInputSchema),z.lazy(() => FileScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => FileScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => FileScalarWhereInputSchema),z.lazy(() => FileScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  name: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  mime_type: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  size_bytes: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  sharepoint_id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  folder_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  source_file_id: z.union([ z.lazy(() => IntNullableFilterSchema),z.number() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidNullableFilterSchema),z.string() ]).optional().nullable(),
}).strict();

export const DocumentTextUpsertWithWhereUniqueWithoutProjectInputSchema: z.ZodType<Prisma.DocumentTextUpsertWithWhereUniqueWithoutProjectInput> = z.object({
  where: z.lazy(() => DocumentTextWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => DocumentTextUpdateWithoutProjectInputSchema),z.lazy(() => DocumentTextUncheckedUpdateWithoutProjectInputSchema) ]),
  create: z.union([ z.lazy(() => DocumentTextCreateWithoutProjectInputSchema),z.lazy(() => DocumentTextUncheckedCreateWithoutProjectInputSchema) ]),
}).strict();

export const DocumentTextUpdateWithWhereUniqueWithoutProjectInputSchema: z.ZodType<Prisma.DocumentTextUpdateWithWhereUniqueWithoutProjectInput> = z.object({
  where: z.lazy(() => DocumentTextWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => DocumentTextUpdateWithoutProjectInputSchema),z.lazy(() => DocumentTextUncheckedUpdateWithoutProjectInputSchema) ]),
}).strict();

export const DocumentTextUpdateManyWithWhereWithoutProjectInputSchema: z.ZodType<Prisma.DocumentTextUpdateManyWithWhereWithoutProjectInput> = z.object({
  where: z.lazy(() => DocumentTextScalarWhereInputSchema),
  data: z.union([ z.lazy(() => DocumentTextUpdateManyMutationInputSchema),z.lazy(() => DocumentTextUncheckedUpdateManyWithoutProjectInputSchema) ]),
}).strict();

export const DocumentTextScalarWhereInputSchema: z.ZodType<Prisma.DocumentTextScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => DocumentTextScalarWhereInputSchema),z.lazy(() => DocumentTextScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => DocumentTextScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => DocumentTextScalarWhereInputSchema),z.lazy(() => DocumentTextScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  type: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  page_number: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  file_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  text: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  data: z.lazy(() => JsonFilterSchema).optional(),
  table_start_page_number: z.union([ z.lazy(() => IntNullableFilterSchema),z.number() ]).optional().nullable(),
  document_type: z.union([ z.lazy(() => EnumDocumentTypeNullableFilterSchema),z.lazy(() => DocumentTypeSchema) ]).optional().nullable(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidNullableFilterSchema),z.string() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const GenDocSectionUpsertWithWhereUniqueWithoutProjectInputSchema: z.ZodType<Prisma.GenDocSectionUpsertWithWhereUniqueWithoutProjectInput> = z.object({
  where: z.lazy(() => GenDocSectionWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => GenDocSectionUpdateWithoutProjectInputSchema),z.lazy(() => GenDocSectionUncheckedUpdateWithoutProjectInputSchema) ]),
  create: z.union([ z.lazy(() => GenDocSectionCreateWithoutProjectInputSchema),z.lazy(() => GenDocSectionUncheckedCreateWithoutProjectInputSchema) ]),
}).strict();

export const GenDocSectionUpdateWithWhereUniqueWithoutProjectInputSchema: z.ZodType<Prisma.GenDocSectionUpdateWithWhereUniqueWithoutProjectInput> = z.object({
  where: z.lazy(() => GenDocSectionWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => GenDocSectionUpdateWithoutProjectInputSchema),z.lazy(() => GenDocSectionUncheckedUpdateWithoutProjectInputSchema) ]),
}).strict();

export const GenDocSectionUpdateManyWithWhereWithoutProjectInputSchema: z.ZodType<Prisma.GenDocSectionUpdateManyWithWhereWithoutProjectInput> = z.object({
  where: z.lazy(() => GenDocSectionScalarWhereInputSchema),
  data: z.union([ z.lazy(() => GenDocSectionUpdateManyMutationInputSchema),z.lazy(() => GenDocSectionUncheckedUpdateManyWithoutProjectInputSchema) ]),
}).strict();

export const GenDocSectionScalarWhereInputSchema: z.ZodType<Prisma.GenDocSectionScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => GenDocSectionScalarWhereInputSchema),z.lazy(() => GenDocSectionScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => GenDocSectionScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => GenDocSectionScalarWhereInputSchema),z.lazy(() => GenDocSectionScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  sort_order: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  title: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  narrative: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  sources: z.lazy(() => JsonNullableListFilterSchema).optional(),
  charts: z.lazy(() => JsonNullableListFilterSchema).optional(),
  markdown_content: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  structured_content: z.lazy(() => JsonNullableFilterSchema).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidNullableFilterSchema),z.string() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const MetaDataUpsertWithWhereUniqueWithoutProjectInputSchema: z.ZodType<Prisma.MetaDataUpsertWithWhereUniqueWithoutProjectInput> = z.object({
  where: z.lazy(() => MetaDataWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => MetaDataUpdateWithoutProjectInputSchema),z.lazy(() => MetaDataUncheckedUpdateWithoutProjectInputSchema) ]),
  create: z.union([ z.lazy(() => MetaDataCreateWithoutProjectInputSchema),z.lazy(() => MetaDataUncheckedCreateWithoutProjectInputSchema) ]),
}).strict();

export const MetaDataUpdateWithWhereUniqueWithoutProjectInputSchema: z.ZodType<Prisma.MetaDataUpdateWithWhereUniqueWithoutProjectInput> = z.object({
  where: z.lazy(() => MetaDataWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => MetaDataUpdateWithoutProjectInputSchema),z.lazy(() => MetaDataUncheckedUpdateWithoutProjectInputSchema) ]),
}).strict();

export const MetaDataUpdateManyWithWhereWithoutProjectInputSchema: z.ZodType<Prisma.MetaDataUpdateManyWithWhereWithoutProjectInput> = z.object({
  where: z.lazy(() => MetaDataScalarWhereInputSchema),
  data: z.union([ z.lazy(() => MetaDataUpdateManyMutationInputSchema),z.lazy(() => MetaDataUncheckedUpdateManyWithoutProjectInputSchema) ]),
}).strict();

export const MetaDataScalarWhereInputSchema: z.ZodType<Prisma.MetaDataScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => MetaDataScalarWhereInputSchema),z.lazy(() => MetaDataScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => MetaDataScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => MetaDataScalarWhereInputSchema),z.lazy(() => MetaDataScalarWhereInputSchema).array() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  key: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  value: z.lazy(() => JsonFilterSchema).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidNullableFilterSchema),z.string() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const AnswerUpsertWithWhereUniqueWithoutProjectInputSchema: z.ZodType<Prisma.AnswerUpsertWithWhereUniqueWithoutProjectInput> = z.object({
  where: z.lazy(() => AnswerWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => AnswerUpdateWithoutProjectInputSchema),z.lazy(() => AnswerUncheckedUpdateWithoutProjectInputSchema) ]),
  create: z.union([ z.lazy(() => AnswerCreateWithoutProjectInputSchema),z.lazy(() => AnswerUncheckedCreateWithoutProjectInputSchema) ]),
}).strict();

export const AnswerUpdateWithWhereUniqueWithoutProjectInputSchema: z.ZodType<Prisma.AnswerUpdateWithWhereUniqueWithoutProjectInput> = z.object({
  where: z.lazy(() => AnswerWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => AnswerUpdateWithoutProjectInputSchema),z.lazy(() => AnswerUncheckedUpdateWithoutProjectInputSchema) ]),
}).strict();

export const AnswerUpdateManyWithWhereWithoutProjectInputSchema: z.ZodType<Prisma.AnswerUpdateManyWithWhereWithoutProjectInput> = z.object({
  where: z.lazy(() => AnswerScalarWhereInputSchema),
  data: z.union([ z.lazy(() => AnswerUpdateManyMutationInputSchema),z.lazy(() => AnswerUncheckedUpdateManyWithoutProjectInputSchema) ]),
}).strict();

export const AnswerScalarWhereInputSchema: z.ZodType<Prisma.AnswerScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => AnswerScalarWhereInputSchema),z.lazy(() => AnswerScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => AnswerScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AnswerScalarWhereInputSchema),z.lazy(() => AnswerScalarWhereInputSchema).array() ]).optional(),
  answer_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  project_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  question_key: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  section: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  rephrased_question: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  answer_type: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  distance_to_original_question: z.union([ z.lazy(() => FloatFilterSchema),z.number() ]).optional(),
  value: z.lazy(() => JsonFilterSchema).optional(),
  chain_of_thought_uuid: z.union([ z.lazy(() => UuidNullableFilterSchema),z.string() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const ProjectCreateWithoutFolderInputSchema: z.ZodType<Prisma.ProjectCreateWithoutFolderInput> = z.object({
  name: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  user: z.lazy(() => UserCreateNestedOneWithoutProjectsInputSchema),
  seller_logo: z.lazy(() => ImageCreateNestedOneWithoutLogo_for_projectInputSchema).optional(),
  text_chunk: z.lazy(() => TextChunkCreateNestedManyWithoutProjectInputSchema).optional(),
  file: z.lazy(() => FileCreateNestedManyWithoutProjectInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextCreateNestedManyWithoutProjectInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionCreateNestedManyWithoutProjectInputSchema).optional(),
  metaData: z.lazy(() => MetaDataCreateNestedManyWithoutProjectInputSchema).optional(),
  answers: z.lazy(() => AnswerCreateNestedManyWithoutProjectInputSchema).optional()
}).strict();

export const ProjectUncheckedCreateWithoutFolderInputSchema: z.ZodType<Prisma.ProjectUncheckedCreateWithoutFolderInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  user_id: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  seller_logo_id: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  text_chunk: z.lazy(() => TextChunkUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  file: z.lazy(() => FileUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  answers: z.lazy(() => AnswerUncheckedCreateNestedManyWithoutProjectInputSchema).optional()
}).strict();

export const ProjectCreateOrConnectWithoutFolderInputSchema: z.ZodType<Prisma.ProjectCreateOrConnectWithoutFolderInput> = z.object({
  where: z.lazy(() => ProjectWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ProjectCreateWithoutFolderInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutFolderInputSchema) ]),
}).strict();

export const FileCreateWithoutFolderInputSchema: z.ZodType<Prisma.FileCreateWithoutFolderInput> = z.object({
  name: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int(),
  sharepoint_id: z.string(),
  source_file_id: z.number().int().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  project: z.lazy(() => ProjectCreateNestedOneWithoutFileInputSchema),
  chunks: z.lazy(() => TextChunkCreateNestedManyWithoutFileInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextCreateNestedManyWithoutFileInputSchema).optional(),
  image: z.lazy(() => ImageCreateNestedManyWithoutFileInputSchema).optional()
}).strict();

export const FileUncheckedCreateWithoutFolderInputSchema: z.ZodType<Prisma.FileUncheckedCreateWithoutFolderInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int(),
  sharepoint_id: z.string(),
  project_id: z.number().int(),
  source_file_id: z.number().int().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  chunks: z.lazy(() => TextChunkUncheckedCreateNestedManyWithoutFileInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedCreateNestedManyWithoutFileInputSchema).optional(),
  image: z.lazy(() => ImageUncheckedCreateNestedManyWithoutFileInputSchema).optional()
}).strict();

export const FileCreateOrConnectWithoutFolderInputSchema: z.ZodType<Prisma.FileCreateOrConnectWithoutFolderInput> = z.object({
  where: z.lazy(() => FileWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => FileCreateWithoutFolderInputSchema),z.lazy(() => FileUncheckedCreateWithoutFolderInputSchema) ]),
}).strict();

export const FileCreateManyFolderInputEnvelopeSchema: z.ZodType<Prisma.FileCreateManyFolderInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => FileCreateManyFolderInputSchema),z.lazy(() => FileCreateManyFolderInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const FolderCreateWithoutParentInputSchema: z.ZodType<Prisma.FolderCreateWithoutParentInput> = z.object({
  name: z.string(),
  sharepoint_id: z.string(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  project: z.lazy(() => ProjectCreateNestedOneWithoutFolderInputSchema),
  files: z.lazy(() => FileCreateNestedManyWithoutFolderInputSchema).optional(),
  folders: z.lazy(() => FolderCreateNestedManyWithoutParentInputSchema).optional()
}).strict();

export const FolderUncheckedCreateWithoutParentInputSchema: z.ZodType<Prisma.FolderUncheckedCreateWithoutParentInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  sharepoint_id: z.string(),
  project_id: z.number().int(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  files: z.lazy(() => FileUncheckedCreateNestedManyWithoutFolderInputSchema).optional(),
  folders: z.lazy(() => FolderUncheckedCreateNestedManyWithoutParentInputSchema).optional()
}).strict();

export const FolderCreateOrConnectWithoutParentInputSchema: z.ZodType<Prisma.FolderCreateOrConnectWithoutParentInput> = z.object({
  where: z.lazy(() => FolderWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => FolderCreateWithoutParentInputSchema),z.lazy(() => FolderUncheckedCreateWithoutParentInputSchema) ]),
}).strict();

export const FolderCreateManyParentInputEnvelopeSchema: z.ZodType<Prisma.FolderCreateManyParentInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => FolderCreateManyParentInputSchema),z.lazy(() => FolderCreateManyParentInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const FolderCreateWithoutFoldersInputSchema: z.ZodType<Prisma.FolderCreateWithoutFoldersInput> = z.object({
  name: z.string(),
  sharepoint_id: z.string(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  project: z.lazy(() => ProjectCreateNestedOneWithoutFolderInputSchema),
  files: z.lazy(() => FileCreateNestedManyWithoutFolderInputSchema).optional(),
  parent: z.lazy(() => FolderCreateNestedOneWithoutFoldersInputSchema).optional()
}).strict();

export const FolderUncheckedCreateWithoutFoldersInputSchema: z.ZodType<Prisma.FolderUncheckedCreateWithoutFoldersInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  parent_id: z.number().int().optional().nullable(),
  sharepoint_id: z.string(),
  project_id: z.number().int(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  files: z.lazy(() => FileUncheckedCreateNestedManyWithoutFolderInputSchema).optional()
}).strict();

export const FolderCreateOrConnectWithoutFoldersInputSchema: z.ZodType<Prisma.FolderCreateOrConnectWithoutFoldersInput> = z.object({
  where: z.lazy(() => FolderWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => FolderCreateWithoutFoldersInputSchema),z.lazy(() => FolderUncheckedCreateWithoutFoldersInputSchema) ]),
}).strict();

export const ProjectUpsertWithoutFolderInputSchema: z.ZodType<Prisma.ProjectUpsertWithoutFolderInput> = z.object({
  update: z.union([ z.lazy(() => ProjectUpdateWithoutFolderInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutFolderInputSchema) ]),
  create: z.union([ z.lazy(() => ProjectCreateWithoutFolderInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutFolderInputSchema) ]),
  where: z.lazy(() => ProjectWhereInputSchema).optional()
}).strict();

export const ProjectUpdateToOneWithWhereWithoutFolderInputSchema: z.ZodType<Prisma.ProjectUpdateToOneWithWhereWithoutFolderInput> = z.object({
  where: z.lazy(() => ProjectWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => ProjectUpdateWithoutFolderInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutFolderInputSchema) ]),
}).strict();

export const ProjectUpdateWithoutFolderInputSchema: z.ZodType<Prisma.ProjectUpdateWithoutFolderInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  user: z.lazy(() => UserUpdateOneRequiredWithoutProjectsNestedInputSchema).optional(),
  seller_logo: z.lazy(() => ImageUpdateOneWithoutLogo_for_projectNestedInputSchema).optional(),
  text_chunk: z.lazy(() => TextChunkUpdateManyWithoutProjectNestedInputSchema).optional(),
  file: z.lazy(() => FileUpdateManyWithoutProjectNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUpdateManyWithoutProjectNestedInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUpdateManyWithoutProjectNestedInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUpdateManyWithoutProjectNestedInputSchema).optional(),
  answers: z.lazy(() => AnswerUpdateManyWithoutProjectNestedInputSchema).optional()
}).strict();

export const ProjectUncheckedUpdateWithoutFolderInputSchema: z.ZodType<Prisma.ProjectUncheckedUpdateWithoutFolderInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  user_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  seller_logo_id: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  text_chunk: z.lazy(() => TextChunkUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  file: z.lazy(() => FileUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  answers: z.lazy(() => AnswerUncheckedUpdateManyWithoutProjectNestedInputSchema).optional()
}).strict();

export const FileUpsertWithWhereUniqueWithoutFolderInputSchema: z.ZodType<Prisma.FileUpsertWithWhereUniqueWithoutFolderInput> = z.object({
  where: z.lazy(() => FileWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => FileUpdateWithoutFolderInputSchema),z.lazy(() => FileUncheckedUpdateWithoutFolderInputSchema) ]),
  create: z.union([ z.lazy(() => FileCreateWithoutFolderInputSchema),z.lazy(() => FileUncheckedCreateWithoutFolderInputSchema) ]),
}).strict();

export const FileUpdateWithWhereUniqueWithoutFolderInputSchema: z.ZodType<Prisma.FileUpdateWithWhereUniqueWithoutFolderInput> = z.object({
  where: z.lazy(() => FileWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => FileUpdateWithoutFolderInputSchema),z.lazy(() => FileUncheckedUpdateWithoutFolderInputSchema) ]),
}).strict();

export const FileUpdateManyWithWhereWithoutFolderInputSchema: z.ZodType<Prisma.FileUpdateManyWithWhereWithoutFolderInput> = z.object({
  where: z.lazy(() => FileScalarWhereInputSchema),
  data: z.union([ z.lazy(() => FileUpdateManyMutationInputSchema),z.lazy(() => FileUncheckedUpdateManyWithoutFolderInputSchema) ]),
}).strict();

export const FolderUpsertWithWhereUniqueWithoutParentInputSchema: z.ZodType<Prisma.FolderUpsertWithWhereUniqueWithoutParentInput> = z.object({
  where: z.lazy(() => FolderWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => FolderUpdateWithoutParentInputSchema),z.lazy(() => FolderUncheckedUpdateWithoutParentInputSchema) ]),
  create: z.union([ z.lazy(() => FolderCreateWithoutParentInputSchema),z.lazy(() => FolderUncheckedCreateWithoutParentInputSchema) ]),
}).strict();

export const FolderUpdateWithWhereUniqueWithoutParentInputSchema: z.ZodType<Prisma.FolderUpdateWithWhereUniqueWithoutParentInput> = z.object({
  where: z.lazy(() => FolderWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => FolderUpdateWithoutParentInputSchema),z.lazy(() => FolderUncheckedUpdateWithoutParentInputSchema) ]),
}).strict();

export const FolderUpdateManyWithWhereWithoutParentInputSchema: z.ZodType<Prisma.FolderUpdateManyWithWhereWithoutParentInput> = z.object({
  where: z.lazy(() => FolderScalarWhereInputSchema),
  data: z.union([ z.lazy(() => FolderUpdateManyMutationInputSchema),z.lazy(() => FolderUncheckedUpdateManyWithoutParentInputSchema) ]),
}).strict();

export const FolderUpsertWithoutFoldersInputSchema: z.ZodType<Prisma.FolderUpsertWithoutFoldersInput> = z.object({
  update: z.union([ z.lazy(() => FolderUpdateWithoutFoldersInputSchema),z.lazy(() => FolderUncheckedUpdateWithoutFoldersInputSchema) ]),
  create: z.union([ z.lazy(() => FolderCreateWithoutFoldersInputSchema),z.lazy(() => FolderUncheckedCreateWithoutFoldersInputSchema) ]),
  where: z.lazy(() => FolderWhereInputSchema).optional()
}).strict();

export const FolderUpdateToOneWithWhereWithoutFoldersInputSchema: z.ZodType<Prisma.FolderUpdateToOneWithWhereWithoutFoldersInput> = z.object({
  where: z.lazy(() => FolderWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => FolderUpdateWithoutFoldersInputSchema),z.lazy(() => FolderUncheckedUpdateWithoutFoldersInputSchema) ]),
}).strict();

export const FolderUpdateWithoutFoldersInputSchema: z.ZodType<Prisma.FolderUpdateWithoutFoldersInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  project: z.lazy(() => ProjectUpdateOneRequiredWithoutFolderNestedInputSchema).optional(),
  files: z.lazy(() => FileUpdateManyWithoutFolderNestedInputSchema).optional(),
  parent: z.lazy(() => FolderUpdateOneWithoutFoldersNestedInputSchema).optional()
}).strict();

export const FolderUncheckedUpdateWithoutFoldersInputSchema: z.ZodType<Prisma.FolderUncheckedUpdateWithoutFoldersInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  parent_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  files: z.lazy(() => FileUncheckedUpdateManyWithoutFolderNestedInputSchema).optional()
}).strict();

export const ProjectCreateWithoutFileInputSchema: z.ZodType<Prisma.ProjectCreateWithoutFileInput> = z.object({
  name: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  user: z.lazy(() => UserCreateNestedOneWithoutProjectsInputSchema),
  seller_logo: z.lazy(() => ImageCreateNestedOneWithoutLogo_for_projectInputSchema).optional(),
  text_chunk: z.lazy(() => TextChunkCreateNestedManyWithoutProjectInputSchema).optional(),
  folder: z.lazy(() => FolderCreateNestedManyWithoutProjectInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextCreateNestedManyWithoutProjectInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionCreateNestedManyWithoutProjectInputSchema).optional(),
  metaData: z.lazy(() => MetaDataCreateNestedManyWithoutProjectInputSchema).optional(),
  answers: z.lazy(() => AnswerCreateNestedManyWithoutProjectInputSchema).optional()
}).strict();

export const ProjectUncheckedCreateWithoutFileInputSchema: z.ZodType<Prisma.ProjectUncheckedCreateWithoutFileInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  user_id: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  seller_logo_id: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  text_chunk: z.lazy(() => TextChunkUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  folder: z.lazy(() => FolderUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  answers: z.lazy(() => AnswerUncheckedCreateNestedManyWithoutProjectInputSchema).optional()
}).strict();

export const ProjectCreateOrConnectWithoutFileInputSchema: z.ZodType<Prisma.ProjectCreateOrConnectWithoutFileInput> = z.object({
  where: z.lazy(() => ProjectWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ProjectCreateWithoutFileInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutFileInputSchema) ]),
}).strict();

export const FolderCreateWithoutFilesInputSchema: z.ZodType<Prisma.FolderCreateWithoutFilesInput> = z.object({
  name: z.string(),
  sharepoint_id: z.string(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  project: z.lazy(() => ProjectCreateNestedOneWithoutFolderInputSchema),
  folders: z.lazy(() => FolderCreateNestedManyWithoutParentInputSchema).optional(),
  parent: z.lazy(() => FolderCreateNestedOneWithoutFoldersInputSchema).optional()
}).strict();

export const FolderUncheckedCreateWithoutFilesInputSchema: z.ZodType<Prisma.FolderUncheckedCreateWithoutFilesInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  parent_id: z.number().int().optional().nullable(),
  sharepoint_id: z.string(),
  project_id: z.number().int(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  folders: z.lazy(() => FolderUncheckedCreateNestedManyWithoutParentInputSchema).optional()
}).strict();

export const FolderCreateOrConnectWithoutFilesInputSchema: z.ZodType<Prisma.FolderCreateOrConnectWithoutFilesInput> = z.object({
  where: z.lazy(() => FolderWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => FolderCreateWithoutFilesInputSchema),z.lazy(() => FolderUncheckedCreateWithoutFilesInputSchema) ]),
}).strict();

export const DocumentTextCreateWithoutFileInputSchema: z.ZodType<Prisma.DocumentTextCreateWithoutFileInput> = z.object({
  type: z.string(),
  page_number: z.number().int().optional(),
  text: z.string(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.number().int().optional().nullable(),
  document_type: z.lazy(() => DocumentTypeSchema).optional().nullable(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  project: z.lazy(() => ProjectCreateNestedOneWithoutDocumentTextInputSchema),
  chunks: z.lazy(() => TextChunkCreateNestedManyWithoutDocument_textInputSchema).optional()
}).strict();

export const DocumentTextUncheckedCreateWithoutFileInputSchema: z.ZodType<Prisma.DocumentTextUncheckedCreateWithoutFileInput> = z.object({
  id: z.number().int().optional(),
  type: z.string(),
  page_number: z.number().int().optional(),
  project_id: z.number().int(),
  text: z.string(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.number().int().optional().nullable(),
  document_type: z.lazy(() => DocumentTypeSchema).optional().nullable(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  chunks: z.lazy(() => TextChunkUncheckedCreateNestedManyWithoutDocument_textInputSchema).optional()
}).strict();

export const DocumentTextCreateOrConnectWithoutFileInputSchema: z.ZodType<Prisma.DocumentTextCreateOrConnectWithoutFileInput> = z.object({
  where: z.lazy(() => DocumentTextWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => DocumentTextCreateWithoutFileInputSchema),z.lazy(() => DocumentTextUncheckedCreateWithoutFileInputSchema) ]),
}).strict();

export const DocumentTextCreateManyFileInputEnvelopeSchema: z.ZodType<Prisma.DocumentTextCreateManyFileInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => DocumentTextCreateManyFileInputSchema),z.lazy(() => DocumentTextCreateManyFileInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const ImageCreateWithoutFileInputSchema: z.ZodType<Prisma.ImageCreateWithoutFileInput> = z.object({
  id: z.string().cuid().optional(),
  width: z.number().int(),
  height: z.number().int(),
  is_photo: z.boolean().optional().nullable(),
  image_category: z.string().optional().nullable(),
  upload_source: z.lazy(() => ImageUploadSourceSchema),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  logo_for_project: z.lazy(() => ProjectCreateNestedOneWithoutSeller_logoInputSchema).optional()
}).strict();

export const ImageUncheckedCreateWithoutFileInputSchema: z.ZodType<Prisma.ImageUncheckedCreateWithoutFileInput> = z.object({
  id: z.string().cuid().optional(),
  width: z.number().int(),
  height: z.number().int(),
  is_photo: z.boolean().optional().nullable(),
  image_category: z.string().optional().nullable(),
  upload_source: z.lazy(() => ImageUploadSourceSchema),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  logo_for_project: z.lazy(() => ProjectUncheckedCreateNestedOneWithoutSeller_logoInputSchema).optional()
}).strict();

export const ImageCreateOrConnectWithoutFileInputSchema: z.ZodType<Prisma.ImageCreateOrConnectWithoutFileInput> = z.object({
  where: z.lazy(() => ImageWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ImageCreateWithoutFileInputSchema),z.lazy(() => ImageUncheckedCreateWithoutFileInputSchema) ]),
}).strict();

export const ImageCreateManyFileInputEnvelopeSchema: z.ZodType<Prisma.ImageCreateManyFileInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => ImageCreateManyFileInputSchema),z.lazy(() => ImageCreateManyFileInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const ProjectUpsertWithoutFileInputSchema: z.ZodType<Prisma.ProjectUpsertWithoutFileInput> = z.object({
  update: z.union([ z.lazy(() => ProjectUpdateWithoutFileInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutFileInputSchema) ]),
  create: z.union([ z.lazy(() => ProjectCreateWithoutFileInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutFileInputSchema) ]),
  where: z.lazy(() => ProjectWhereInputSchema).optional()
}).strict();

export const ProjectUpdateToOneWithWhereWithoutFileInputSchema: z.ZodType<Prisma.ProjectUpdateToOneWithWhereWithoutFileInput> = z.object({
  where: z.lazy(() => ProjectWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => ProjectUpdateWithoutFileInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutFileInputSchema) ]),
}).strict();

export const ProjectUpdateWithoutFileInputSchema: z.ZodType<Prisma.ProjectUpdateWithoutFileInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  user: z.lazy(() => UserUpdateOneRequiredWithoutProjectsNestedInputSchema).optional(),
  seller_logo: z.lazy(() => ImageUpdateOneWithoutLogo_for_projectNestedInputSchema).optional(),
  text_chunk: z.lazy(() => TextChunkUpdateManyWithoutProjectNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUpdateManyWithoutProjectNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUpdateManyWithoutProjectNestedInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUpdateManyWithoutProjectNestedInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUpdateManyWithoutProjectNestedInputSchema).optional(),
  answers: z.lazy(() => AnswerUpdateManyWithoutProjectNestedInputSchema).optional()
}).strict();

export const ProjectUncheckedUpdateWithoutFileInputSchema: z.ZodType<Prisma.ProjectUncheckedUpdateWithoutFileInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  user_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  seller_logo_id: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  text_chunk: z.lazy(() => TextChunkUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  answers: z.lazy(() => AnswerUncheckedUpdateManyWithoutProjectNestedInputSchema).optional()
}).strict();

export const FolderUpsertWithoutFilesInputSchema: z.ZodType<Prisma.FolderUpsertWithoutFilesInput> = z.object({
  update: z.union([ z.lazy(() => FolderUpdateWithoutFilesInputSchema),z.lazy(() => FolderUncheckedUpdateWithoutFilesInputSchema) ]),
  create: z.union([ z.lazy(() => FolderCreateWithoutFilesInputSchema),z.lazy(() => FolderUncheckedCreateWithoutFilesInputSchema) ]),
  where: z.lazy(() => FolderWhereInputSchema).optional()
}).strict();

export const FolderUpdateToOneWithWhereWithoutFilesInputSchema: z.ZodType<Prisma.FolderUpdateToOneWithWhereWithoutFilesInput> = z.object({
  where: z.lazy(() => FolderWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => FolderUpdateWithoutFilesInputSchema),z.lazy(() => FolderUncheckedUpdateWithoutFilesInputSchema) ]),
}).strict();

export const FolderUpdateWithoutFilesInputSchema: z.ZodType<Prisma.FolderUpdateWithoutFilesInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  project: z.lazy(() => ProjectUpdateOneRequiredWithoutFolderNestedInputSchema).optional(),
  folders: z.lazy(() => FolderUpdateManyWithoutParentNestedInputSchema).optional(),
  parent: z.lazy(() => FolderUpdateOneWithoutFoldersNestedInputSchema).optional()
}).strict();

export const FolderUncheckedUpdateWithoutFilesInputSchema: z.ZodType<Prisma.FolderUncheckedUpdateWithoutFilesInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  parent_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  folders: z.lazy(() => FolderUncheckedUpdateManyWithoutParentNestedInputSchema).optional()
}).strict();

export const TextChunkUpdateWithWhereUniqueWithoutFileInputSchema: z.ZodType<Prisma.TextChunkUpdateWithWhereUniqueWithoutFileInput> = z.object({
  where: z.lazy(() => TextChunkWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => TextChunkUpdateWithoutFileInputSchema),z.lazy(() => TextChunkUncheckedUpdateWithoutFileInputSchema) ]),
}).strict();

export const TextChunkUpdateManyWithWhereWithoutFileInputSchema: z.ZodType<Prisma.TextChunkUpdateManyWithWhereWithoutFileInput> = z.object({
  where: z.lazy(() => TextChunkScalarWhereInputSchema),
  data: z.union([ z.lazy(() => TextChunkUpdateManyMutationInputSchema),z.lazy(() => TextChunkUncheckedUpdateManyWithoutFileInputSchema) ]),
}).strict();

export const DocumentTextUpsertWithWhereUniqueWithoutFileInputSchema: z.ZodType<Prisma.DocumentTextUpsertWithWhereUniqueWithoutFileInput> = z.object({
  where: z.lazy(() => DocumentTextWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => DocumentTextUpdateWithoutFileInputSchema),z.lazy(() => DocumentTextUncheckedUpdateWithoutFileInputSchema) ]),
  create: z.union([ z.lazy(() => DocumentTextCreateWithoutFileInputSchema),z.lazy(() => DocumentTextUncheckedCreateWithoutFileInputSchema) ]),
}).strict();

export const DocumentTextUpdateWithWhereUniqueWithoutFileInputSchema: z.ZodType<Prisma.DocumentTextUpdateWithWhereUniqueWithoutFileInput> = z.object({
  where: z.lazy(() => DocumentTextWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => DocumentTextUpdateWithoutFileInputSchema),z.lazy(() => DocumentTextUncheckedUpdateWithoutFileInputSchema) ]),
}).strict();

export const DocumentTextUpdateManyWithWhereWithoutFileInputSchema: z.ZodType<Prisma.DocumentTextUpdateManyWithWhereWithoutFileInput> = z.object({
  where: z.lazy(() => DocumentTextScalarWhereInputSchema),
  data: z.union([ z.lazy(() => DocumentTextUpdateManyMutationInputSchema),z.lazy(() => DocumentTextUncheckedUpdateManyWithoutFileInputSchema) ]),
}).strict();

export const ImageUpsertWithWhereUniqueWithoutFileInputSchema: z.ZodType<Prisma.ImageUpsertWithWhereUniqueWithoutFileInput> = z.object({
  where: z.lazy(() => ImageWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => ImageUpdateWithoutFileInputSchema),z.lazy(() => ImageUncheckedUpdateWithoutFileInputSchema) ]),
  create: z.union([ z.lazy(() => ImageCreateWithoutFileInputSchema),z.lazy(() => ImageUncheckedCreateWithoutFileInputSchema) ]),
}).strict();

export const ImageUpdateWithWhereUniqueWithoutFileInputSchema: z.ZodType<Prisma.ImageUpdateWithWhereUniqueWithoutFileInput> = z.object({
  where: z.lazy(() => ImageWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => ImageUpdateWithoutFileInputSchema),z.lazy(() => ImageUncheckedUpdateWithoutFileInputSchema) ]),
}).strict();

export const ImageUpdateManyWithWhereWithoutFileInputSchema: z.ZodType<Prisma.ImageUpdateManyWithWhereWithoutFileInput> = z.object({
  where: z.lazy(() => ImageScalarWhereInputSchema),
  data: z.union([ z.lazy(() => ImageUpdateManyMutationInputSchema),z.lazy(() => ImageUncheckedUpdateManyWithoutFileInputSchema) ]),
}).strict();

export const ImageScalarWhereInputSchema: z.ZodType<Prisma.ImageScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => ImageScalarWhereInputSchema),z.lazy(() => ImageScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => ImageScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => ImageScalarWhereInputSchema),z.lazy(() => ImageScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  file_id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  width: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  height: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  is_photo: z.union([ z.lazy(() => BoolNullableFilterSchema),z.boolean() ]).optional().nullable(),
  image_category: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  upload_source: z.union([ z.lazy(() => EnumImageUploadSourceFilterSchema),z.lazy(() => ImageUploadSourceSchema) ]).optional(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const UserCreateWithoutAccountsInputSchema: z.ZodType<Prisma.UserCreateWithoutAccountsInput> = z.object({
  id: z.string().cuid().optional(),
  name: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  emailVerified: z.coerce.date().optional().nullable(),
  image: z.string().optional().nullable(),
  credits: z.number().int().optional(),
  phone_number: z.string().optional().nullable(),
  office_address: z.string().optional().nullable(),
  office_city: z.string().optional().nullable(),
  office_state: z.string().optional().nullable(),
  office_zip: z.string().optional().nullable(),
  business_website: z.string().optional().nullable(),
  cim_cover_email: z.string().optional().nullable(),
  sessions: z.lazy(() => SessionCreateNestedManyWithoutUserInputSchema).optional(),
  projects: z.lazy(() => ProjectCreateNestedManyWithoutUserInputSchema).optional(),
  checkout_sessions: z.lazy(() => CheckoutSessionCreateNestedManyWithoutUserInputSchema).optional()
}).strict();

export const UserUncheckedCreateWithoutAccountsInputSchema: z.ZodType<Prisma.UserUncheckedCreateWithoutAccountsInput> = z.object({
  id: z.string().cuid().optional(),
  name: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  emailVerified: z.coerce.date().optional().nullable(),
  image: z.string().optional().nullable(),
  credits: z.number().int().optional(),
  phone_number: z.string().optional().nullable(),
  office_address: z.string().optional().nullable(),
  office_city: z.string().optional().nullable(),
  office_state: z.string().optional().nullable(),
  office_zip: z.string().optional().nullable(),
  business_website: z.string().optional().nullable(),
  cim_cover_email: z.string().optional().nullable(),
  sessions: z.lazy(() => SessionUncheckedCreateNestedManyWithoutUserInputSchema).optional(),
  projects: z.lazy(() => ProjectUncheckedCreateNestedManyWithoutUserInputSchema).optional(),
  checkout_sessions: z.lazy(() => CheckoutSessionUncheckedCreateNestedManyWithoutUserInputSchema).optional()
}).strict();

export const UserCreateOrConnectWithoutAccountsInputSchema: z.ZodType<Prisma.UserCreateOrConnectWithoutAccountsInput> = z.object({
  where: z.lazy(() => UserWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => UserCreateWithoutAccountsInputSchema),z.lazy(() => UserUncheckedCreateWithoutAccountsInputSchema) ]),
}).strict();

export const UserUpsertWithoutAccountsInputSchema: z.ZodType<Prisma.UserUpsertWithoutAccountsInput> = z.object({
  update: z.union([ z.lazy(() => UserUpdateWithoutAccountsInputSchema),z.lazy(() => UserUncheckedUpdateWithoutAccountsInputSchema) ]),
  create: z.union([ z.lazy(() => UserCreateWithoutAccountsInputSchema),z.lazy(() => UserUncheckedCreateWithoutAccountsInputSchema) ]),
  where: z.lazy(() => UserWhereInputSchema).optional()
}).strict();

export const UserUpdateToOneWithWhereWithoutAccountsInputSchema: z.ZodType<Prisma.UserUpdateToOneWithWhereWithoutAccountsInput> = z.object({
  where: z.lazy(() => UserWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => UserUpdateWithoutAccountsInputSchema),z.lazy(() => UserUncheckedUpdateWithoutAccountsInputSchema) ]),
}).strict();

export const UserUpdateWithoutAccountsInputSchema: z.ZodType<Prisma.UserUpdateWithoutAccountsInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  emailVerified: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  credits: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  phone_number: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_address: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_city: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_state: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_zip: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  business_website: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  cim_cover_email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  sessions: z.lazy(() => SessionUpdateManyWithoutUserNestedInputSchema).optional(),
  projects: z.lazy(() => ProjectUpdateManyWithoutUserNestedInputSchema).optional(),
  checkout_sessions: z.lazy(() => CheckoutSessionUpdateManyWithoutUserNestedInputSchema).optional()
}).strict();

export const UserUncheckedUpdateWithoutAccountsInputSchema: z.ZodType<Prisma.UserUncheckedUpdateWithoutAccountsInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  emailVerified: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  credits: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  phone_number: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_address: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_city: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_state: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_zip: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  business_website: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  cim_cover_email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  sessions: z.lazy(() => SessionUncheckedUpdateManyWithoutUserNestedInputSchema).optional(),
  projects: z.lazy(() => ProjectUncheckedUpdateManyWithoutUserNestedInputSchema).optional(),
  checkout_sessions: z.lazy(() => CheckoutSessionUncheckedUpdateManyWithoutUserNestedInputSchema).optional()
}).strict();

export const UserCreateWithoutSessionsInputSchema: z.ZodType<Prisma.UserCreateWithoutSessionsInput> = z.object({
  id: z.string().cuid().optional(),
  name: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  emailVerified: z.coerce.date().optional().nullable(),
  image: z.string().optional().nullable(),
  credits: z.number().int().optional(),
  phone_number: z.string().optional().nullable(),
  office_address: z.string().optional().nullable(),
  office_city: z.string().optional().nullable(),
  office_state: z.string().optional().nullable(),
  office_zip: z.string().optional().nullable(),
  business_website: z.string().optional().nullable(),
  cim_cover_email: z.string().optional().nullable(),
  accounts: z.lazy(() => AccountCreateNestedManyWithoutUserInputSchema).optional(),
  projects: z.lazy(() => ProjectCreateNestedManyWithoutUserInputSchema).optional(),
  checkout_sessions: z.lazy(() => CheckoutSessionCreateNestedManyWithoutUserInputSchema).optional()
}).strict();

export const UserUncheckedCreateWithoutSessionsInputSchema: z.ZodType<Prisma.UserUncheckedCreateWithoutSessionsInput> = z.object({
  id: z.string().cuid().optional(),
  name: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  emailVerified: z.coerce.date().optional().nullable(),
  image: z.string().optional().nullable(),
  credits: z.number().int().optional(),
  phone_number: z.string().optional().nullable(),
  office_address: z.string().optional().nullable(),
  office_city: z.string().optional().nullable(),
  office_state: z.string().optional().nullable(),
  office_zip: z.string().optional().nullable(),
  business_website: z.string().optional().nullable(),
  cim_cover_email: z.string().optional().nullable(),
  accounts: z.lazy(() => AccountUncheckedCreateNestedManyWithoutUserInputSchema).optional(),
  projects: z.lazy(() => ProjectUncheckedCreateNestedManyWithoutUserInputSchema).optional(),
  checkout_sessions: z.lazy(() => CheckoutSessionUncheckedCreateNestedManyWithoutUserInputSchema).optional()
}).strict();

export const UserCreateOrConnectWithoutSessionsInputSchema: z.ZodType<Prisma.UserCreateOrConnectWithoutSessionsInput> = z.object({
  where: z.lazy(() => UserWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => UserCreateWithoutSessionsInputSchema),z.lazy(() => UserUncheckedCreateWithoutSessionsInputSchema) ]),
}).strict();

export const UserUpsertWithoutSessionsInputSchema: z.ZodType<Prisma.UserUpsertWithoutSessionsInput> = z.object({
  update: z.union([ z.lazy(() => UserUpdateWithoutSessionsInputSchema),z.lazy(() => UserUncheckedUpdateWithoutSessionsInputSchema) ]),
  create: z.union([ z.lazy(() => UserCreateWithoutSessionsInputSchema),z.lazy(() => UserUncheckedCreateWithoutSessionsInputSchema) ]),
  where: z.lazy(() => UserWhereInputSchema).optional()
}).strict();

export const UserUpdateToOneWithWhereWithoutSessionsInputSchema: z.ZodType<Prisma.UserUpdateToOneWithWhereWithoutSessionsInput> = z.object({
  where: z.lazy(() => UserWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => UserUpdateWithoutSessionsInputSchema),z.lazy(() => UserUncheckedUpdateWithoutSessionsInputSchema) ]),
}).strict();

export const UserUpdateWithoutSessionsInputSchema: z.ZodType<Prisma.UserUpdateWithoutSessionsInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  emailVerified: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  credits: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  phone_number: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_address: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_city: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_state: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_zip: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  business_website: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  cim_cover_email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  accounts: z.lazy(() => AccountUpdateManyWithoutUserNestedInputSchema).optional(),
  projects: z.lazy(() => ProjectUpdateManyWithoutUserNestedInputSchema).optional(),
  checkout_sessions: z.lazy(() => CheckoutSessionUpdateManyWithoutUserNestedInputSchema).optional()
}).strict();

export const UserUncheckedUpdateWithoutSessionsInputSchema: z.ZodType<Prisma.UserUncheckedUpdateWithoutSessionsInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  emailVerified: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  credits: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  phone_number: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_address: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_city: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_state: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_zip: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  business_website: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  cim_cover_email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  accounts: z.lazy(() => AccountUncheckedUpdateManyWithoutUserNestedInputSchema).optional(),
  projects: z.lazy(() => ProjectUncheckedUpdateManyWithoutUserNestedInputSchema).optional(),
  checkout_sessions: z.lazy(() => CheckoutSessionUncheckedUpdateManyWithoutUserNestedInputSchema).optional()
}).strict();

export const AccountCreateWithoutUserInputSchema: z.ZodType<Prisma.AccountCreateWithoutUserInput> = z.object({
  id: z.string().cuid().optional(),
  type: z.string(),
  provider: z.string(),
  providerAccountId: z.string(),
  refresh_token: z.string().optional().nullable(),
  access_token: z.string().optional().nullable(),
  expires_at: z.number().int().optional().nullable(),
  token_type: z.string().optional().nullable(),
  scope: z.string().optional().nullable(),
  id_token: z.string().optional().nullable(),
  session_state: z.string().optional().nullable(),
  refresh_token_expires_in: z.number().int().optional().nullable()
}).strict();

export const AccountUncheckedCreateWithoutUserInputSchema: z.ZodType<Prisma.AccountUncheckedCreateWithoutUserInput> = z.object({
  id: z.string().cuid().optional(),
  type: z.string(),
  provider: z.string(),
  providerAccountId: z.string(),
  refresh_token: z.string().optional().nullable(),
  access_token: z.string().optional().nullable(),
  expires_at: z.number().int().optional().nullable(),
  token_type: z.string().optional().nullable(),
  scope: z.string().optional().nullable(),
  id_token: z.string().optional().nullable(),
  session_state: z.string().optional().nullable(),
  refresh_token_expires_in: z.number().int().optional().nullable()
}).strict();

export const AccountCreateOrConnectWithoutUserInputSchema: z.ZodType<Prisma.AccountCreateOrConnectWithoutUserInput> = z.object({
  where: z.lazy(() => AccountWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => AccountCreateWithoutUserInputSchema),z.lazy(() => AccountUncheckedCreateWithoutUserInputSchema) ]),
}).strict();

export const AccountCreateManyUserInputEnvelopeSchema: z.ZodType<Prisma.AccountCreateManyUserInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => AccountCreateManyUserInputSchema),z.lazy(() => AccountCreateManyUserInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const SessionCreateWithoutUserInputSchema: z.ZodType<Prisma.SessionCreateWithoutUserInput> = z.object({
  id: z.string().cuid().optional(),
  sessionToken: z.string(),
  expires: z.coerce.date()
}).strict();

export const SessionUncheckedCreateWithoutUserInputSchema: z.ZodType<Prisma.SessionUncheckedCreateWithoutUserInput> = z.object({
  id: z.string().cuid().optional(),
  sessionToken: z.string(),
  expires: z.coerce.date()
}).strict();

export const SessionCreateOrConnectWithoutUserInputSchema: z.ZodType<Prisma.SessionCreateOrConnectWithoutUserInput> = z.object({
  where: z.lazy(() => SessionWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => SessionCreateWithoutUserInputSchema),z.lazy(() => SessionUncheckedCreateWithoutUserInputSchema) ]),
}).strict();

export const SessionCreateManyUserInputEnvelopeSchema: z.ZodType<Prisma.SessionCreateManyUserInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => SessionCreateManyUserInputSchema),z.lazy(() => SessionCreateManyUserInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const ProjectCreateWithoutUserInputSchema: z.ZodType<Prisma.ProjectCreateWithoutUserInput> = z.object({
  name: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  seller_logo: z.lazy(() => ImageCreateNestedOneWithoutLogo_for_projectInputSchema).optional(),
  text_chunk: z.lazy(() => TextChunkCreateNestedManyWithoutProjectInputSchema).optional(),
  folder: z.lazy(() => FolderCreateNestedManyWithoutProjectInputSchema).optional(),
  file: z.lazy(() => FileCreateNestedManyWithoutProjectInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextCreateNestedManyWithoutProjectInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionCreateNestedManyWithoutProjectInputSchema).optional(),
  metaData: z.lazy(() => MetaDataCreateNestedManyWithoutProjectInputSchema).optional(),
  answers: z.lazy(() => AnswerCreateNestedManyWithoutProjectInputSchema).optional()
}).strict();

export const ProjectUncheckedCreateWithoutUserInputSchema: z.ZodType<Prisma.ProjectUncheckedCreateWithoutUserInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  seller_logo_id: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  text_chunk: z.lazy(() => TextChunkUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  folder: z.lazy(() => FolderUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  file: z.lazy(() => FileUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  answers: z.lazy(() => AnswerUncheckedCreateNestedManyWithoutProjectInputSchema).optional()
}).strict();

export const ProjectCreateOrConnectWithoutUserInputSchema: z.ZodType<Prisma.ProjectCreateOrConnectWithoutUserInput> = z.object({
  where: z.lazy(() => ProjectWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ProjectCreateWithoutUserInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutUserInputSchema) ]),
}).strict();

export const ProjectCreateManyUserInputEnvelopeSchema: z.ZodType<Prisma.ProjectCreateManyUserInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => ProjectCreateManyUserInputSchema),z.lazy(() => ProjectCreateManyUserInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const CheckoutSessionCreateWithoutUserInputSchema: z.ZodType<Prisma.CheckoutSessionCreateWithoutUserInput> = z.object({
  id: z.string().cuid().optional(),
  stripe_session_id: z.string(),
  credited: z.boolean().optional(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const CheckoutSessionUncheckedCreateWithoutUserInputSchema: z.ZodType<Prisma.CheckoutSessionUncheckedCreateWithoutUserInput> = z.object({
  id: z.string().cuid().optional(),
  stripe_session_id: z.string(),
  credited: z.boolean().optional(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const CheckoutSessionCreateOrConnectWithoutUserInputSchema: z.ZodType<Prisma.CheckoutSessionCreateOrConnectWithoutUserInput> = z.object({
  where: z.lazy(() => CheckoutSessionWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => CheckoutSessionCreateWithoutUserInputSchema),z.lazy(() => CheckoutSessionUncheckedCreateWithoutUserInputSchema) ]),
}).strict();

export const CheckoutSessionCreateManyUserInputEnvelopeSchema: z.ZodType<Prisma.CheckoutSessionCreateManyUserInputEnvelope> = z.object({
  data: z.union([ z.lazy(() => CheckoutSessionCreateManyUserInputSchema),z.lazy(() => CheckoutSessionCreateManyUserInputSchema).array() ]),
  skipDuplicates: z.boolean().optional()
}).strict();

export const AccountUpsertWithWhereUniqueWithoutUserInputSchema: z.ZodType<Prisma.AccountUpsertWithWhereUniqueWithoutUserInput> = z.object({
  where: z.lazy(() => AccountWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => AccountUpdateWithoutUserInputSchema),z.lazy(() => AccountUncheckedUpdateWithoutUserInputSchema) ]),
  create: z.union([ z.lazy(() => AccountCreateWithoutUserInputSchema),z.lazy(() => AccountUncheckedCreateWithoutUserInputSchema) ]),
}).strict();

export const AccountUpdateWithWhereUniqueWithoutUserInputSchema: z.ZodType<Prisma.AccountUpdateWithWhereUniqueWithoutUserInput> = z.object({
  where: z.lazy(() => AccountWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => AccountUpdateWithoutUserInputSchema),z.lazy(() => AccountUncheckedUpdateWithoutUserInputSchema) ]),
}).strict();

export const AccountUpdateManyWithWhereWithoutUserInputSchema: z.ZodType<Prisma.AccountUpdateManyWithWhereWithoutUserInput> = z.object({
  where: z.lazy(() => AccountScalarWhereInputSchema),
  data: z.union([ z.lazy(() => AccountUpdateManyMutationInputSchema),z.lazy(() => AccountUncheckedUpdateManyWithoutUserInputSchema) ]),
}).strict();

export const AccountScalarWhereInputSchema: z.ZodType<Prisma.AccountScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => AccountScalarWhereInputSchema),z.lazy(() => AccountScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => AccountScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => AccountScalarWhereInputSchema),z.lazy(() => AccountScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  userId: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  type: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  provider: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  providerAccountId: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  refresh_token: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  access_token: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  expires_at: z.union([ z.lazy(() => IntNullableFilterSchema),z.number() ]).optional().nullable(),
  token_type: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  scope: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  id_token: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  session_state: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  refresh_token_expires_in: z.union([ z.lazy(() => IntNullableFilterSchema),z.number() ]).optional().nullable(),
}).strict();

export const SessionUpsertWithWhereUniqueWithoutUserInputSchema: z.ZodType<Prisma.SessionUpsertWithWhereUniqueWithoutUserInput> = z.object({
  where: z.lazy(() => SessionWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => SessionUpdateWithoutUserInputSchema),z.lazy(() => SessionUncheckedUpdateWithoutUserInputSchema) ]),
  create: z.union([ z.lazy(() => SessionCreateWithoutUserInputSchema),z.lazy(() => SessionUncheckedCreateWithoutUserInputSchema) ]),
}).strict();

export const SessionUpdateWithWhereUniqueWithoutUserInputSchema: z.ZodType<Prisma.SessionUpdateWithWhereUniqueWithoutUserInput> = z.object({
  where: z.lazy(() => SessionWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => SessionUpdateWithoutUserInputSchema),z.lazy(() => SessionUncheckedUpdateWithoutUserInputSchema) ]),
}).strict();

export const SessionUpdateManyWithWhereWithoutUserInputSchema: z.ZodType<Prisma.SessionUpdateManyWithWhereWithoutUserInput> = z.object({
  where: z.lazy(() => SessionScalarWhereInputSchema),
  data: z.union([ z.lazy(() => SessionUpdateManyMutationInputSchema),z.lazy(() => SessionUncheckedUpdateManyWithoutUserInputSchema) ]),
}).strict();

export const SessionScalarWhereInputSchema: z.ZodType<Prisma.SessionScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => SessionScalarWhereInputSchema),z.lazy(() => SessionScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => SessionScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => SessionScalarWhereInputSchema),z.lazy(() => SessionScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  sessionToken: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  userId: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  expires: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const ProjectUpsertWithWhereUniqueWithoutUserInputSchema: z.ZodType<Prisma.ProjectUpsertWithWhereUniqueWithoutUserInput> = z.object({
  where: z.lazy(() => ProjectWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => ProjectUpdateWithoutUserInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutUserInputSchema) ]),
  create: z.union([ z.lazy(() => ProjectCreateWithoutUserInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutUserInputSchema) ]),
}).strict();

export const ProjectUpdateWithWhereUniqueWithoutUserInputSchema: z.ZodType<Prisma.ProjectUpdateWithWhereUniqueWithoutUserInput> = z.object({
  where: z.lazy(() => ProjectWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => ProjectUpdateWithoutUserInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutUserInputSchema) ]),
}).strict();

export const ProjectUpdateManyWithWhereWithoutUserInputSchema: z.ZodType<Prisma.ProjectUpdateManyWithWhereWithoutUserInput> = z.object({
  where: z.lazy(() => ProjectScalarWhereInputSchema),
  data: z.union([ z.lazy(() => ProjectUpdateManyMutationInputSchema),z.lazy(() => ProjectUncheckedUpdateManyWithoutUserInputSchema) ]),
}).strict();

export const ProjectScalarWhereInputSchema: z.ZodType<Prisma.ProjectScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => ProjectScalarWhereInputSchema),z.lazy(() => ProjectScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => ProjectScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => ProjectScalarWhereInputSchema),z.lazy(() => ProjectScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => IntFilterSchema),z.number() ]).optional(),
  name: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  user_id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  state: z.union([ z.lazy(() => EnumProjectStateFilterSchema),z.lazy(() => ProjectStateSchema) ]).optional(),
  website_url: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  seller_logo_id: z.union([ z.lazy(() => StringNullableFilterSchema),z.string() ]).optional().nullable(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const CheckoutSessionUpsertWithWhereUniqueWithoutUserInputSchema: z.ZodType<Prisma.CheckoutSessionUpsertWithWhereUniqueWithoutUserInput> = z.object({
  where: z.lazy(() => CheckoutSessionWhereUniqueInputSchema),
  update: z.union([ z.lazy(() => CheckoutSessionUpdateWithoutUserInputSchema),z.lazy(() => CheckoutSessionUncheckedUpdateWithoutUserInputSchema) ]),
  create: z.union([ z.lazy(() => CheckoutSessionCreateWithoutUserInputSchema),z.lazy(() => CheckoutSessionUncheckedCreateWithoutUserInputSchema) ]),
}).strict();

export const CheckoutSessionUpdateWithWhereUniqueWithoutUserInputSchema: z.ZodType<Prisma.CheckoutSessionUpdateWithWhereUniqueWithoutUserInput> = z.object({
  where: z.lazy(() => CheckoutSessionWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => CheckoutSessionUpdateWithoutUserInputSchema),z.lazy(() => CheckoutSessionUncheckedUpdateWithoutUserInputSchema) ]),
}).strict();

export const CheckoutSessionUpdateManyWithWhereWithoutUserInputSchema: z.ZodType<Prisma.CheckoutSessionUpdateManyWithWhereWithoutUserInput> = z.object({
  where: z.lazy(() => CheckoutSessionScalarWhereInputSchema),
  data: z.union([ z.lazy(() => CheckoutSessionUpdateManyMutationInputSchema),z.lazy(() => CheckoutSessionUncheckedUpdateManyWithoutUserInputSchema) ]),
}).strict();

export const CheckoutSessionScalarWhereInputSchema: z.ZodType<Prisma.CheckoutSessionScalarWhereInput> = z.object({
  AND: z.union([ z.lazy(() => CheckoutSessionScalarWhereInputSchema),z.lazy(() => CheckoutSessionScalarWhereInputSchema).array() ]).optional(),
  OR: z.lazy(() => CheckoutSessionScalarWhereInputSchema).array().optional(),
  NOT: z.union([ z.lazy(() => CheckoutSessionScalarWhereInputSchema),z.lazy(() => CheckoutSessionScalarWhereInputSchema).array() ]).optional(),
  id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  stripe_session_id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  user_id: z.union([ z.lazy(() => StringFilterSchema),z.string() ]).optional(),
  credited: z.union([ z.lazy(() => BoolFilterSchema),z.boolean() ]).optional(),
  created_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
  updated_at: z.union([ z.lazy(() => DateTimeFilterSchema),z.coerce.date() ]).optional(),
}).strict();

export const UserCreateWithoutCheckout_sessionsInputSchema: z.ZodType<Prisma.UserCreateWithoutCheckout_sessionsInput> = z.object({
  id: z.string().cuid().optional(),
  name: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  emailVerified: z.coerce.date().optional().nullable(),
  image: z.string().optional().nullable(),
  credits: z.number().int().optional(),
  phone_number: z.string().optional().nullable(),
  office_address: z.string().optional().nullable(),
  office_city: z.string().optional().nullable(),
  office_state: z.string().optional().nullable(),
  office_zip: z.string().optional().nullable(),
  business_website: z.string().optional().nullable(),
  cim_cover_email: z.string().optional().nullable(),
  accounts: z.lazy(() => AccountCreateNestedManyWithoutUserInputSchema).optional(),
  sessions: z.lazy(() => SessionCreateNestedManyWithoutUserInputSchema).optional(),
  projects: z.lazy(() => ProjectCreateNestedManyWithoutUserInputSchema).optional()
}).strict();

export const UserUncheckedCreateWithoutCheckout_sessionsInputSchema: z.ZodType<Prisma.UserUncheckedCreateWithoutCheckout_sessionsInput> = z.object({
  id: z.string().cuid().optional(),
  name: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  emailVerified: z.coerce.date().optional().nullable(),
  image: z.string().optional().nullable(),
  credits: z.number().int().optional(),
  phone_number: z.string().optional().nullable(),
  office_address: z.string().optional().nullable(),
  office_city: z.string().optional().nullable(),
  office_state: z.string().optional().nullable(),
  office_zip: z.string().optional().nullable(),
  business_website: z.string().optional().nullable(),
  cim_cover_email: z.string().optional().nullable(),
  accounts: z.lazy(() => AccountUncheckedCreateNestedManyWithoutUserInputSchema).optional(),
  sessions: z.lazy(() => SessionUncheckedCreateNestedManyWithoutUserInputSchema).optional(),
  projects: z.lazy(() => ProjectUncheckedCreateNestedManyWithoutUserInputSchema).optional()
}).strict();

export const UserCreateOrConnectWithoutCheckout_sessionsInputSchema: z.ZodType<Prisma.UserCreateOrConnectWithoutCheckout_sessionsInput> = z.object({
  where: z.lazy(() => UserWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => UserCreateWithoutCheckout_sessionsInputSchema),z.lazy(() => UserUncheckedCreateWithoutCheckout_sessionsInputSchema) ]),
}).strict();

export const UserUpsertWithoutCheckout_sessionsInputSchema: z.ZodType<Prisma.UserUpsertWithoutCheckout_sessionsInput> = z.object({
  update: z.union([ z.lazy(() => UserUpdateWithoutCheckout_sessionsInputSchema),z.lazy(() => UserUncheckedUpdateWithoutCheckout_sessionsInputSchema) ]),
  create: z.union([ z.lazy(() => UserCreateWithoutCheckout_sessionsInputSchema),z.lazy(() => UserUncheckedCreateWithoutCheckout_sessionsInputSchema) ]),
  where: z.lazy(() => UserWhereInputSchema).optional()
}).strict();

export const UserUpdateToOneWithWhereWithoutCheckout_sessionsInputSchema: z.ZodType<Prisma.UserUpdateToOneWithWhereWithoutCheckout_sessionsInput> = z.object({
  where: z.lazy(() => UserWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => UserUpdateWithoutCheckout_sessionsInputSchema),z.lazy(() => UserUncheckedUpdateWithoutCheckout_sessionsInputSchema) ]),
}).strict();

export const UserUpdateWithoutCheckout_sessionsInputSchema: z.ZodType<Prisma.UserUpdateWithoutCheckout_sessionsInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  emailVerified: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  credits: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  phone_number: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_address: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_city: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_state: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_zip: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  business_website: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  cim_cover_email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  accounts: z.lazy(() => AccountUpdateManyWithoutUserNestedInputSchema).optional(),
  sessions: z.lazy(() => SessionUpdateManyWithoutUserNestedInputSchema).optional(),
  projects: z.lazy(() => ProjectUpdateManyWithoutUserNestedInputSchema).optional()
}).strict();

export const UserUncheckedUpdateWithoutCheckout_sessionsInputSchema: z.ZodType<Prisma.UserUncheckedUpdateWithoutCheckout_sessionsInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  emailVerified: z.union([ z.coerce.date(),z.lazy(() => NullableDateTimeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  credits: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  phone_number: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_address: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_city: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_state: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  office_zip: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  business_website: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  cim_cover_email: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  accounts: z.lazy(() => AccountUncheckedUpdateManyWithoutUserNestedInputSchema).optional(),
  sessions: z.lazy(() => SessionUncheckedUpdateManyWithoutUserNestedInputSchema).optional(),
  projects: z.lazy(() => ProjectUncheckedUpdateManyWithoutUserNestedInputSchema).optional()
}).strict();

export const FileCreateWithoutDocumentTextInputSchema: z.ZodType<Prisma.FileCreateWithoutDocumentTextInput> = z.object({
  name: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int(),
  sharepoint_id: z.string(),
  source_file_id: z.number().int().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  project: z.lazy(() => ProjectCreateNestedOneWithoutFileInputSchema),
  folder: z.lazy(() => FolderCreateNestedOneWithoutFilesInputSchema),
  chunks: z.lazy(() => TextChunkCreateNestedManyWithoutFileInputSchema).optional(),
  image: z.lazy(() => ImageCreateNestedManyWithoutFileInputSchema).optional()
}).strict();

export const FileUncheckedCreateWithoutDocumentTextInputSchema: z.ZodType<Prisma.FileUncheckedCreateWithoutDocumentTextInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int(),
  sharepoint_id: z.string(),
  project_id: z.number().int(),
  folder_id: z.number().int(),
  source_file_id: z.number().int().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  chunks: z.lazy(() => TextChunkUncheckedCreateNestedManyWithoutFileInputSchema).optional(),
  image: z.lazy(() => ImageUncheckedCreateNestedManyWithoutFileInputSchema).optional()
}).strict();

export const FileCreateOrConnectWithoutDocumentTextInputSchema: z.ZodType<Prisma.FileCreateOrConnectWithoutDocumentTextInput> = z.object({
  where: z.lazy(() => FileWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => FileCreateWithoutDocumentTextInputSchema),z.lazy(() => FileUncheckedCreateWithoutDocumentTextInputSchema) ]),
}).strict();

export const ProjectCreateWithoutDocumentTextInputSchema: z.ZodType<Prisma.ProjectCreateWithoutDocumentTextInput> = z.object({
  name: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  user: z.lazy(() => UserCreateNestedOneWithoutProjectsInputSchema),
  seller_logo: z.lazy(() => ImageCreateNestedOneWithoutLogo_for_projectInputSchema).optional(),
  text_chunk: z.lazy(() => TextChunkCreateNestedManyWithoutProjectInputSchema).optional(),
  folder: z.lazy(() => FolderCreateNestedManyWithoutProjectInputSchema).optional(),
  file: z.lazy(() => FileCreateNestedManyWithoutProjectInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionCreateNestedManyWithoutProjectInputSchema).optional(),
  metaData: z.lazy(() => MetaDataCreateNestedManyWithoutProjectInputSchema).optional(),
  answers: z.lazy(() => AnswerCreateNestedManyWithoutProjectInputSchema).optional()
}).strict();

export const ProjectUncheckedCreateWithoutDocumentTextInputSchema: z.ZodType<Prisma.ProjectUncheckedCreateWithoutDocumentTextInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  user_id: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  seller_logo_id: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  text_chunk: z.lazy(() => TextChunkUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  folder: z.lazy(() => FolderUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  file: z.lazy(() => FileUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  answers: z.lazy(() => AnswerUncheckedCreateNestedManyWithoutProjectInputSchema).optional()
}).strict();

export const ProjectCreateOrConnectWithoutDocumentTextInputSchema: z.ZodType<Prisma.ProjectCreateOrConnectWithoutDocumentTextInput> = z.object({
  where: z.lazy(() => ProjectWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ProjectCreateWithoutDocumentTextInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutDocumentTextInputSchema) ]),
}).strict();

export const FileUpsertWithoutDocumentTextInputSchema: z.ZodType<Prisma.FileUpsertWithoutDocumentTextInput> = z.object({
  update: z.union([ z.lazy(() => FileUpdateWithoutDocumentTextInputSchema),z.lazy(() => FileUncheckedUpdateWithoutDocumentTextInputSchema) ]),
  create: z.union([ z.lazy(() => FileCreateWithoutDocumentTextInputSchema),z.lazy(() => FileUncheckedCreateWithoutDocumentTextInputSchema) ]),
  where: z.lazy(() => FileWhereInputSchema).optional()
}).strict();

export const FileUpdateToOneWithWhereWithoutDocumentTextInputSchema: z.ZodType<Prisma.FileUpdateToOneWithWhereWithoutDocumentTextInput> = z.object({
  where: z.lazy(() => FileWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => FileUpdateWithoutDocumentTextInputSchema),z.lazy(() => FileUncheckedUpdateWithoutDocumentTextInputSchema) ]),
}).strict();

export const FileUpdateWithoutDocumentTextInputSchema: z.ZodType<Prisma.FileUpdateWithoutDocumentTextInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  mime_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  size_bytes: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  source_file_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  project: z.lazy(() => ProjectUpdateOneRequiredWithoutFileNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUpdateOneRequiredWithoutFilesNestedInputSchema).optional(),
  chunks: z.lazy(() => TextChunkUpdateManyWithoutFileNestedInputSchema).optional(),
  image: z.lazy(() => ImageUpdateManyWithoutFileNestedInputSchema).optional()
}).strict();

export const FileUncheckedUpdateWithoutDocumentTextInputSchema: z.ZodType<Prisma.FileUncheckedUpdateWithoutDocumentTextInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  mime_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  size_bytes: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  folder_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  source_file_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  chunks: z.lazy(() => TextChunkUncheckedUpdateManyWithoutFileNestedInputSchema).optional(),
  image: z.lazy(() => ImageUncheckedUpdateManyWithoutFileNestedInputSchema).optional()
}).strict();

export const ProjectUpsertWithoutDocumentTextInputSchema: z.ZodType<Prisma.ProjectUpsertWithoutDocumentTextInput> = z.object({
  update: z.union([ z.lazy(() => ProjectUpdateWithoutDocumentTextInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutDocumentTextInputSchema) ]),
  create: z.union([ z.lazy(() => ProjectCreateWithoutDocumentTextInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutDocumentTextInputSchema) ]),
  where: z.lazy(() => ProjectWhereInputSchema).optional()
}).strict();

export const ProjectUpdateToOneWithWhereWithoutDocumentTextInputSchema: z.ZodType<Prisma.ProjectUpdateToOneWithWhereWithoutDocumentTextInput> = z.object({
  where: z.lazy(() => ProjectWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => ProjectUpdateWithoutDocumentTextInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutDocumentTextInputSchema) ]),
}).strict();

export const ProjectUpdateWithoutDocumentTextInputSchema: z.ZodType<Prisma.ProjectUpdateWithoutDocumentTextInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  user: z.lazy(() => UserUpdateOneRequiredWithoutProjectsNestedInputSchema).optional(),
  seller_logo: z.lazy(() => ImageUpdateOneWithoutLogo_for_projectNestedInputSchema).optional(),
  text_chunk: z.lazy(() => TextChunkUpdateManyWithoutProjectNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUpdateManyWithoutProjectNestedInputSchema).optional(),
  file: z.lazy(() => FileUpdateManyWithoutProjectNestedInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUpdateManyWithoutProjectNestedInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUpdateManyWithoutProjectNestedInputSchema).optional(),
  answers: z.lazy(() => AnswerUpdateManyWithoutProjectNestedInputSchema).optional()
}).strict();

export const ProjectUncheckedUpdateWithoutDocumentTextInputSchema: z.ZodType<Prisma.ProjectUncheckedUpdateWithoutDocumentTextInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  user_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  seller_logo_id: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  text_chunk: z.lazy(() => TextChunkUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  file: z.lazy(() => FileUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  answers: z.lazy(() => AnswerUncheckedUpdateManyWithoutProjectNestedInputSchema).optional()
}).strict();

export const TextChunkUpdateWithWhereUniqueWithoutDocument_textInputSchema: z.ZodType<Prisma.TextChunkUpdateWithWhereUniqueWithoutDocument_textInput> = z.object({
  where: z.lazy(() => TextChunkWhereUniqueInputSchema),
  data: z.union([ z.lazy(() => TextChunkUpdateWithoutDocument_textInputSchema),z.lazy(() => TextChunkUncheckedUpdateWithoutDocument_textInputSchema) ]),
}).strict();

export const TextChunkUpdateManyWithWhereWithoutDocument_textInputSchema: z.ZodType<Prisma.TextChunkUpdateManyWithWhereWithoutDocument_textInput> = z.object({
  where: z.lazy(() => TextChunkScalarWhereInputSchema),
  data: z.union([ z.lazy(() => TextChunkUpdateManyMutationInputSchema),z.lazy(() => TextChunkUncheckedUpdateManyWithoutDocument_textInputSchema) ]),
}).strict();

export const ProjectCreateWithoutMetaDataInputSchema: z.ZodType<Prisma.ProjectCreateWithoutMetaDataInput> = z.object({
  name: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  user: z.lazy(() => UserCreateNestedOneWithoutProjectsInputSchema),
  seller_logo: z.lazy(() => ImageCreateNestedOneWithoutLogo_for_projectInputSchema).optional(),
  text_chunk: z.lazy(() => TextChunkCreateNestedManyWithoutProjectInputSchema).optional(),
  folder: z.lazy(() => FolderCreateNestedManyWithoutProjectInputSchema).optional(),
  file: z.lazy(() => FileCreateNestedManyWithoutProjectInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextCreateNestedManyWithoutProjectInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionCreateNestedManyWithoutProjectInputSchema).optional(),
  answers: z.lazy(() => AnswerCreateNestedManyWithoutProjectInputSchema).optional()
}).strict();

export const ProjectUncheckedCreateWithoutMetaDataInputSchema: z.ZodType<Prisma.ProjectUncheckedCreateWithoutMetaDataInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  user_id: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  seller_logo_id: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  text_chunk: z.lazy(() => TextChunkUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  folder: z.lazy(() => FolderUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  file: z.lazy(() => FileUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  answers: z.lazy(() => AnswerUncheckedCreateNestedManyWithoutProjectInputSchema).optional()
}).strict();

export const ProjectCreateOrConnectWithoutMetaDataInputSchema: z.ZodType<Prisma.ProjectCreateOrConnectWithoutMetaDataInput> = z.object({
  where: z.lazy(() => ProjectWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ProjectCreateWithoutMetaDataInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutMetaDataInputSchema) ]),
}).strict();

export const ProjectUpsertWithoutMetaDataInputSchema: z.ZodType<Prisma.ProjectUpsertWithoutMetaDataInput> = z.object({
  update: z.union([ z.lazy(() => ProjectUpdateWithoutMetaDataInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutMetaDataInputSchema) ]),
  create: z.union([ z.lazy(() => ProjectCreateWithoutMetaDataInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutMetaDataInputSchema) ]),
  where: z.lazy(() => ProjectWhereInputSchema).optional()
}).strict();

export const ProjectUpdateToOneWithWhereWithoutMetaDataInputSchema: z.ZodType<Prisma.ProjectUpdateToOneWithWhereWithoutMetaDataInput> = z.object({
  where: z.lazy(() => ProjectWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => ProjectUpdateWithoutMetaDataInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutMetaDataInputSchema) ]),
}).strict();

export const ProjectUpdateWithoutMetaDataInputSchema: z.ZodType<Prisma.ProjectUpdateWithoutMetaDataInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  user: z.lazy(() => UserUpdateOneRequiredWithoutProjectsNestedInputSchema).optional(),
  seller_logo: z.lazy(() => ImageUpdateOneWithoutLogo_for_projectNestedInputSchema).optional(),
  text_chunk: z.lazy(() => TextChunkUpdateManyWithoutProjectNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUpdateManyWithoutProjectNestedInputSchema).optional(),
  file: z.lazy(() => FileUpdateManyWithoutProjectNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUpdateManyWithoutProjectNestedInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUpdateManyWithoutProjectNestedInputSchema).optional(),
  answers: z.lazy(() => AnswerUpdateManyWithoutProjectNestedInputSchema).optional()
}).strict();

export const ProjectUncheckedUpdateWithoutMetaDataInputSchema: z.ZodType<Prisma.ProjectUncheckedUpdateWithoutMetaDataInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  user_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  seller_logo_id: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  text_chunk: z.lazy(() => TextChunkUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  file: z.lazy(() => FileUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  answers: z.lazy(() => AnswerUncheckedUpdateManyWithoutProjectNestedInputSchema).optional()
}).strict();

export const ProjectCreateWithoutGenDocSectionsInputSchema: z.ZodType<Prisma.ProjectCreateWithoutGenDocSectionsInput> = z.object({
  name: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  user: z.lazy(() => UserCreateNestedOneWithoutProjectsInputSchema),
  seller_logo: z.lazy(() => ImageCreateNestedOneWithoutLogo_for_projectInputSchema).optional(),
  text_chunk: z.lazy(() => TextChunkCreateNestedManyWithoutProjectInputSchema).optional(),
  folder: z.lazy(() => FolderCreateNestedManyWithoutProjectInputSchema).optional(),
  file: z.lazy(() => FileCreateNestedManyWithoutProjectInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextCreateNestedManyWithoutProjectInputSchema).optional(),
  metaData: z.lazy(() => MetaDataCreateNestedManyWithoutProjectInputSchema).optional(),
  answers: z.lazy(() => AnswerCreateNestedManyWithoutProjectInputSchema).optional()
}).strict();

export const ProjectUncheckedCreateWithoutGenDocSectionsInputSchema: z.ZodType<Prisma.ProjectUncheckedCreateWithoutGenDocSectionsInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  user_id: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  seller_logo_id: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  text_chunk: z.lazy(() => TextChunkUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  folder: z.lazy(() => FolderUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  file: z.lazy(() => FileUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  answers: z.lazy(() => AnswerUncheckedCreateNestedManyWithoutProjectInputSchema).optional()
}).strict();

export const ProjectCreateOrConnectWithoutGenDocSectionsInputSchema: z.ZodType<Prisma.ProjectCreateOrConnectWithoutGenDocSectionsInput> = z.object({
  where: z.lazy(() => ProjectWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ProjectCreateWithoutGenDocSectionsInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutGenDocSectionsInputSchema) ]),
}).strict();

export const ProjectUpsertWithoutGenDocSectionsInputSchema: z.ZodType<Prisma.ProjectUpsertWithoutGenDocSectionsInput> = z.object({
  update: z.union([ z.lazy(() => ProjectUpdateWithoutGenDocSectionsInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutGenDocSectionsInputSchema) ]),
  create: z.union([ z.lazy(() => ProjectCreateWithoutGenDocSectionsInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutGenDocSectionsInputSchema) ]),
  where: z.lazy(() => ProjectWhereInputSchema).optional()
}).strict();

export const ProjectUpdateToOneWithWhereWithoutGenDocSectionsInputSchema: z.ZodType<Prisma.ProjectUpdateToOneWithWhereWithoutGenDocSectionsInput> = z.object({
  where: z.lazy(() => ProjectWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => ProjectUpdateWithoutGenDocSectionsInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutGenDocSectionsInputSchema) ]),
}).strict();

export const ProjectUpdateWithoutGenDocSectionsInputSchema: z.ZodType<Prisma.ProjectUpdateWithoutGenDocSectionsInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  user: z.lazy(() => UserUpdateOneRequiredWithoutProjectsNestedInputSchema).optional(),
  seller_logo: z.lazy(() => ImageUpdateOneWithoutLogo_for_projectNestedInputSchema).optional(),
  text_chunk: z.lazy(() => TextChunkUpdateManyWithoutProjectNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUpdateManyWithoutProjectNestedInputSchema).optional(),
  file: z.lazy(() => FileUpdateManyWithoutProjectNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUpdateManyWithoutProjectNestedInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUpdateManyWithoutProjectNestedInputSchema).optional(),
  answers: z.lazy(() => AnswerUpdateManyWithoutProjectNestedInputSchema).optional()
}).strict();

export const ProjectUncheckedUpdateWithoutGenDocSectionsInputSchema: z.ZodType<Prisma.ProjectUncheckedUpdateWithoutGenDocSectionsInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  user_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  seller_logo_id: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  text_chunk: z.lazy(() => TextChunkUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  file: z.lazy(() => FileUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  answers: z.lazy(() => AnswerUncheckedUpdateManyWithoutProjectNestedInputSchema).optional()
}).strict();

export const ProjectCreateWithoutAnswersInputSchema: z.ZodType<Prisma.ProjectCreateWithoutAnswersInput> = z.object({
  name: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  user: z.lazy(() => UserCreateNestedOneWithoutProjectsInputSchema),
  seller_logo: z.lazy(() => ImageCreateNestedOneWithoutLogo_for_projectInputSchema).optional(),
  text_chunk: z.lazy(() => TextChunkCreateNestedManyWithoutProjectInputSchema).optional(),
  folder: z.lazy(() => FolderCreateNestedManyWithoutProjectInputSchema).optional(),
  file: z.lazy(() => FileCreateNestedManyWithoutProjectInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextCreateNestedManyWithoutProjectInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionCreateNestedManyWithoutProjectInputSchema).optional(),
  metaData: z.lazy(() => MetaDataCreateNestedManyWithoutProjectInputSchema).optional()
}).strict();

export const ProjectUncheckedCreateWithoutAnswersInputSchema: z.ZodType<Prisma.ProjectUncheckedCreateWithoutAnswersInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  user_id: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  seller_logo_id: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  text_chunk: z.lazy(() => TextChunkUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  folder: z.lazy(() => FolderUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  file: z.lazy(() => FileUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUncheckedCreateNestedManyWithoutProjectInputSchema).optional()
}).strict();

export const ProjectCreateOrConnectWithoutAnswersInputSchema: z.ZodType<Prisma.ProjectCreateOrConnectWithoutAnswersInput> = z.object({
  where: z.lazy(() => ProjectWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ProjectCreateWithoutAnswersInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutAnswersInputSchema) ]),
}).strict();

export const ProjectUpsertWithoutAnswersInputSchema: z.ZodType<Prisma.ProjectUpsertWithoutAnswersInput> = z.object({
  update: z.union([ z.lazy(() => ProjectUpdateWithoutAnswersInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutAnswersInputSchema) ]),
  create: z.union([ z.lazy(() => ProjectCreateWithoutAnswersInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutAnswersInputSchema) ]),
  where: z.lazy(() => ProjectWhereInputSchema).optional()
}).strict();

export const ProjectUpdateToOneWithWhereWithoutAnswersInputSchema: z.ZodType<Prisma.ProjectUpdateToOneWithWhereWithoutAnswersInput> = z.object({
  where: z.lazy(() => ProjectWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => ProjectUpdateWithoutAnswersInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutAnswersInputSchema) ]),
}).strict();

export const ProjectUpdateWithoutAnswersInputSchema: z.ZodType<Prisma.ProjectUpdateWithoutAnswersInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  user: z.lazy(() => UserUpdateOneRequiredWithoutProjectsNestedInputSchema).optional(),
  seller_logo: z.lazy(() => ImageUpdateOneWithoutLogo_for_projectNestedInputSchema).optional(),
  text_chunk: z.lazy(() => TextChunkUpdateManyWithoutProjectNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUpdateManyWithoutProjectNestedInputSchema).optional(),
  file: z.lazy(() => FileUpdateManyWithoutProjectNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUpdateManyWithoutProjectNestedInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUpdateManyWithoutProjectNestedInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUpdateManyWithoutProjectNestedInputSchema).optional()
}).strict();

export const ProjectUncheckedUpdateWithoutAnswersInputSchema: z.ZodType<Prisma.ProjectUncheckedUpdateWithoutAnswersInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  user_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  seller_logo_id: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  text_chunk: z.lazy(() => TextChunkUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  file: z.lazy(() => FileUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUncheckedUpdateManyWithoutProjectNestedInputSchema).optional()
}).strict();

export const FileCreateWithoutImageInputSchema: z.ZodType<Prisma.FileCreateWithoutImageInput> = z.object({
  name: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int(),
  sharepoint_id: z.string(),
  source_file_id: z.number().int().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  project: z.lazy(() => ProjectCreateNestedOneWithoutFileInputSchema),
  folder: z.lazy(() => FolderCreateNestedOneWithoutFilesInputSchema),
  chunks: z.lazy(() => TextChunkCreateNestedManyWithoutFileInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextCreateNestedManyWithoutFileInputSchema).optional()
}).strict();

export const FileUncheckedCreateWithoutImageInputSchema: z.ZodType<Prisma.FileUncheckedCreateWithoutImageInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int(),
  sharepoint_id: z.string(),
  project_id: z.number().int(),
  folder_id: z.number().int(),
  source_file_id: z.number().int().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  chunks: z.lazy(() => TextChunkUncheckedCreateNestedManyWithoutFileInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedCreateNestedManyWithoutFileInputSchema).optional()
}).strict();

export const FileCreateOrConnectWithoutImageInputSchema: z.ZodType<Prisma.FileCreateOrConnectWithoutImageInput> = z.object({
  where: z.lazy(() => FileWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => FileCreateWithoutImageInputSchema),z.lazy(() => FileUncheckedCreateWithoutImageInputSchema) ]),
}).strict();

export const ProjectCreateWithoutSeller_logoInputSchema: z.ZodType<Prisma.ProjectCreateWithoutSeller_logoInput> = z.object({
  name: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  user: z.lazy(() => UserCreateNestedOneWithoutProjectsInputSchema),
  text_chunk: z.lazy(() => TextChunkCreateNestedManyWithoutProjectInputSchema).optional(),
  folder: z.lazy(() => FolderCreateNestedManyWithoutProjectInputSchema).optional(),
  file: z.lazy(() => FileCreateNestedManyWithoutProjectInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextCreateNestedManyWithoutProjectInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionCreateNestedManyWithoutProjectInputSchema).optional(),
  metaData: z.lazy(() => MetaDataCreateNestedManyWithoutProjectInputSchema).optional(),
  answers: z.lazy(() => AnswerCreateNestedManyWithoutProjectInputSchema).optional()
}).strict();

export const ProjectUncheckedCreateWithoutSeller_logoInputSchema: z.ZodType<Prisma.ProjectUncheckedCreateWithoutSeller_logoInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  user_id: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  text_chunk: z.lazy(() => TextChunkUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  folder: z.lazy(() => FolderUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  file: z.lazy(() => FileUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUncheckedCreateNestedManyWithoutProjectInputSchema).optional(),
  answers: z.lazy(() => AnswerUncheckedCreateNestedManyWithoutProjectInputSchema).optional()
}).strict();

export const ProjectCreateOrConnectWithoutSeller_logoInputSchema: z.ZodType<Prisma.ProjectCreateOrConnectWithoutSeller_logoInput> = z.object({
  where: z.lazy(() => ProjectWhereUniqueInputSchema),
  create: z.union([ z.lazy(() => ProjectCreateWithoutSeller_logoInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutSeller_logoInputSchema) ]),
}).strict();

export const FileUpsertWithoutImageInputSchema: z.ZodType<Prisma.FileUpsertWithoutImageInput> = z.object({
  update: z.union([ z.lazy(() => FileUpdateWithoutImageInputSchema),z.lazy(() => FileUncheckedUpdateWithoutImageInputSchema) ]),
  create: z.union([ z.lazy(() => FileCreateWithoutImageInputSchema),z.lazy(() => FileUncheckedCreateWithoutImageInputSchema) ]),
  where: z.lazy(() => FileWhereInputSchema).optional()
}).strict();

export const FileUpdateToOneWithWhereWithoutImageInputSchema: z.ZodType<Prisma.FileUpdateToOneWithWhereWithoutImageInput> = z.object({
  where: z.lazy(() => FileWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => FileUpdateWithoutImageInputSchema),z.lazy(() => FileUncheckedUpdateWithoutImageInputSchema) ]),
}).strict();

export const FileUpdateWithoutImageInputSchema: z.ZodType<Prisma.FileUpdateWithoutImageInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  mime_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  size_bytes: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  source_file_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  project: z.lazy(() => ProjectUpdateOneRequiredWithoutFileNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUpdateOneRequiredWithoutFilesNestedInputSchema).optional(),
  chunks: z.lazy(() => TextChunkUpdateManyWithoutFileNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUpdateManyWithoutFileNestedInputSchema).optional()
}).strict();

export const FileUncheckedUpdateWithoutImageInputSchema: z.ZodType<Prisma.FileUncheckedUpdateWithoutImageInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  mime_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  size_bytes: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  folder_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  source_file_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  chunks: z.lazy(() => TextChunkUncheckedUpdateManyWithoutFileNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedUpdateManyWithoutFileNestedInputSchema).optional()
}).strict();

export const ProjectUpsertWithoutSeller_logoInputSchema: z.ZodType<Prisma.ProjectUpsertWithoutSeller_logoInput> = z.object({
  update: z.union([ z.lazy(() => ProjectUpdateWithoutSeller_logoInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutSeller_logoInputSchema) ]),
  create: z.union([ z.lazy(() => ProjectCreateWithoutSeller_logoInputSchema),z.lazy(() => ProjectUncheckedCreateWithoutSeller_logoInputSchema) ]),
  where: z.lazy(() => ProjectWhereInputSchema).optional()
}).strict();

export const ProjectUpdateToOneWithWhereWithoutSeller_logoInputSchema: z.ZodType<Prisma.ProjectUpdateToOneWithWhereWithoutSeller_logoInput> = z.object({
  where: z.lazy(() => ProjectWhereInputSchema).optional(),
  data: z.union([ z.lazy(() => ProjectUpdateWithoutSeller_logoInputSchema),z.lazy(() => ProjectUncheckedUpdateWithoutSeller_logoInputSchema) ]),
}).strict();

export const ProjectUpdateWithoutSeller_logoInputSchema: z.ZodType<Prisma.ProjectUpdateWithoutSeller_logoInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  user: z.lazy(() => UserUpdateOneRequiredWithoutProjectsNestedInputSchema).optional(),
  text_chunk: z.lazy(() => TextChunkUpdateManyWithoutProjectNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUpdateManyWithoutProjectNestedInputSchema).optional(),
  file: z.lazy(() => FileUpdateManyWithoutProjectNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUpdateManyWithoutProjectNestedInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUpdateManyWithoutProjectNestedInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUpdateManyWithoutProjectNestedInputSchema).optional(),
  answers: z.lazy(() => AnswerUpdateManyWithoutProjectNestedInputSchema).optional()
}).strict();

export const ProjectUncheckedUpdateWithoutSeller_logoInputSchema: z.ZodType<Prisma.ProjectUncheckedUpdateWithoutSeller_logoInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  user_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  text_chunk: z.lazy(() => TextChunkUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  file: z.lazy(() => FileUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  answers: z.lazy(() => AnswerUncheckedUpdateManyWithoutProjectNestedInputSchema).optional()
}).strict();

export const FolderCreateManyProjectInputSchema: z.ZodType<Prisma.FolderCreateManyProjectInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  parent_id: z.number().int().optional().nullable(),
  sharepoint_id: z.string(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const FileCreateManyProjectInputSchema: z.ZodType<Prisma.FileCreateManyProjectInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int(),
  sharepoint_id: z.string(),
  folder_id: z.number().int(),
  source_file_id: z.number().int().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  chain_of_thought_uuid: z.string().optional().nullable()
}).strict();

export const DocumentTextCreateManyProjectInputSchema: z.ZodType<Prisma.DocumentTextCreateManyProjectInput> = z.object({
  id: z.number().int().optional(),
  type: z.string(),
  page_number: z.number().int().optional(),
  file_id: z.number().int(),
  text: z.string(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.number().int().optional().nullable(),
  document_type: z.lazy(() => DocumentTypeSchema).optional().nullable(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const GenDocSectionCreateManyProjectInputSchema: z.ZodType<Prisma.GenDocSectionCreateManyProjectInput> = z.object({
  id: z.number().int().optional(),
  sort_order: z.number().int(),
  title: z.string(),
  narrative: z.string(),
  sources: z.union([ z.lazy(() => GenDocSectionCreatesourcesInputSchema),InputJsonValueSchema.array() ]).optional(),
  charts: z.union([ z.lazy(() => GenDocSectionCreatechartsInputSchema),InputJsonValueSchema.array() ]).optional(),
  markdown_content: z.string().optional().nullable(),
  structured_content: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const MetaDataCreateManyProjectInputSchema: z.ZodType<Prisma.MetaDataCreateManyProjectInput> = z.object({
  key: z.string(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const AnswerCreateManyProjectInputSchema: z.ZodType<Prisma.AnswerCreateManyProjectInput> = z.object({
  answer_id: z.number().int().optional(),
  question_key: z.string(),
  section: z.string(),
  rephrased_question: z.string(),
  answer_type: z.string(),
  distance_to_original_question: z.number(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const TextChunkUpdateWithoutProjectInputSchema: z.ZodType<Prisma.TextChunkUpdateWithoutProjectInput> = z.object({
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.lazy(() => TextChunkTypeSchema),z.lazy(() => EnumTextChunkTypeFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  document_text: z.lazy(() => DocumentTextUpdateOneWithoutChunksNestedInputSchema).optional(),
  file: z.lazy(() => FileUpdateOneRequiredWithoutChunksNestedInputSchema).optional()
}).strict();

export const TextChunkUncheckedUpdateWithoutProjectInputSchema: z.ZodType<Prisma.TextChunkUncheckedUpdateWithoutProjectInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.lazy(() => TextChunkTypeSchema),z.lazy(() => EnumTextChunkTypeFieldUpdateOperationsInputSchema) ]).optional(),
  document_text_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  file_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const TextChunkUncheckedUpdateManyWithoutProjectInputSchema: z.ZodType<Prisma.TextChunkUncheckedUpdateManyWithoutProjectInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.lazy(() => TextChunkTypeSchema),z.lazy(() => EnumTextChunkTypeFieldUpdateOperationsInputSchema) ]).optional(),
  document_text_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  file_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const FolderUpdateWithoutProjectInputSchema: z.ZodType<Prisma.FolderUpdateWithoutProjectInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  files: z.lazy(() => FileUpdateManyWithoutFolderNestedInputSchema).optional(),
  folders: z.lazy(() => FolderUpdateManyWithoutParentNestedInputSchema).optional(),
  parent: z.lazy(() => FolderUpdateOneWithoutFoldersNestedInputSchema).optional()
}).strict();

export const FolderUncheckedUpdateWithoutProjectInputSchema: z.ZodType<Prisma.FolderUncheckedUpdateWithoutProjectInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  parent_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  files: z.lazy(() => FileUncheckedUpdateManyWithoutFolderNestedInputSchema).optional(),
  folders: z.lazy(() => FolderUncheckedUpdateManyWithoutParentNestedInputSchema).optional()
}).strict();

export const FolderUncheckedUpdateManyWithoutProjectInputSchema: z.ZodType<Prisma.FolderUncheckedUpdateManyWithoutProjectInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  parent_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const FileUpdateWithoutProjectInputSchema: z.ZodType<Prisma.FileUpdateWithoutProjectInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  mime_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  size_bytes: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  source_file_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  folder: z.lazy(() => FolderUpdateOneRequiredWithoutFilesNestedInputSchema).optional(),
  chunks: z.lazy(() => TextChunkUpdateManyWithoutFileNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUpdateManyWithoutFileNestedInputSchema).optional(),
  image: z.lazy(() => ImageUpdateManyWithoutFileNestedInputSchema).optional()
}).strict();

export const FileUncheckedUpdateWithoutProjectInputSchema: z.ZodType<Prisma.FileUncheckedUpdateWithoutProjectInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  mime_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  size_bytes: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  folder_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  source_file_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  chunks: z.lazy(() => TextChunkUncheckedUpdateManyWithoutFileNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedUpdateManyWithoutFileNestedInputSchema).optional(),
  image: z.lazy(() => ImageUncheckedUpdateManyWithoutFileNestedInputSchema).optional()
}).strict();

export const FileUncheckedUpdateManyWithoutProjectInputSchema: z.ZodType<Prisma.FileUncheckedUpdateManyWithoutProjectInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  mime_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  size_bytes: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  folder_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  source_file_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
}).strict();

export const DocumentTextUpdateWithoutProjectInputSchema: z.ZodType<Prisma.DocumentTextUpdateWithoutProjectInput> = z.object({
  type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  page_number: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  document_type: z.union([ z.lazy(() => DocumentTypeSchema),z.lazy(() => NullableEnumDocumentTypeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  file: z.lazy(() => FileUpdateOneRequiredWithoutDocumentTextNestedInputSchema).optional(),
  chunks: z.lazy(() => TextChunkUpdateManyWithoutDocument_textNestedInputSchema).optional()
}).strict();

export const DocumentTextUncheckedUpdateWithoutProjectInputSchema: z.ZodType<Prisma.DocumentTextUncheckedUpdateWithoutProjectInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  page_number: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  file_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  document_type: z.union([ z.lazy(() => DocumentTypeSchema),z.lazy(() => NullableEnumDocumentTypeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  chunks: z.lazy(() => TextChunkUncheckedUpdateManyWithoutDocument_textNestedInputSchema).optional()
}).strict();

export const DocumentTextUncheckedUpdateManyWithoutProjectInputSchema: z.ZodType<Prisma.DocumentTextUncheckedUpdateManyWithoutProjectInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  page_number: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  file_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  document_type: z.union([ z.lazy(() => DocumentTypeSchema),z.lazy(() => NullableEnumDocumentTypeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const GenDocSectionUpdateWithoutProjectInputSchema: z.ZodType<Prisma.GenDocSectionUpdateWithoutProjectInput> = z.object({
  sort_order: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  narrative: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sources: z.union([ z.lazy(() => GenDocSectionUpdatesourcesInputSchema),InputJsonValueSchema.array() ]).optional(),
  charts: z.union([ z.lazy(() => GenDocSectionUpdatechartsInputSchema),InputJsonValueSchema.array() ]).optional(),
  markdown_content: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  structured_content: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const GenDocSectionUncheckedUpdateWithoutProjectInputSchema: z.ZodType<Prisma.GenDocSectionUncheckedUpdateWithoutProjectInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  sort_order: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  narrative: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sources: z.union([ z.lazy(() => GenDocSectionUpdatesourcesInputSchema),InputJsonValueSchema.array() ]).optional(),
  charts: z.union([ z.lazy(() => GenDocSectionUpdatechartsInputSchema),InputJsonValueSchema.array() ]).optional(),
  markdown_content: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  structured_content: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const GenDocSectionUncheckedUpdateManyWithoutProjectInputSchema: z.ZodType<Prisma.GenDocSectionUncheckedUpdateManyWithoutProjectInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  sort_order: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  title: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  narrative: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sources: z.union([ z.lazy(() => GenDocSectionUpdatesourcesInputSchema),InputJsonValueSchema.array() ]).optional(),
  charts: z.union([ z.lazy(() => GenDocSectionUpdatechartsInputSchema),InputJsonValueSchema.array() ]).optional(),
  markdown_content: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  structured_content: z.union([ z.lazy(() => NullableJsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const MetaDataUpdateWithoutProjectInputSchema: z.ZodType<Prisma.MetaDataUpdateWithoutProjectInput> = z.object({
  key: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const MetaDataUncheckedUpdateWithoutProjectInputSchema: z.ZodType<Prisma.MetaDataUncheckedUpdateWithoutProjectInput> = z.object({
  key: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const MetaDataUncheckedUpdateManyWithoutProjectInputSchema: z.ZodType<Prisma.MetaDataUncheckedUpdateManyWithoutProjectInput> = z.object({
  key: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AnswerUpdateWithoutProjectInputSchema: z.ZodType<Prisma.AnswerUpdateWithoutProjectInput> = z.object({
  question_key: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  section: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  rephrased_question: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  answer_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  distance_to_original_question: z.union([ z.number(),z.lazy(() => FloatFieldUpdateOperationsInputSchema) ]).optional(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AnswerUncheckedUpdateWithoutProjectInputSchema: z.ZodType<Prisma.AnswerUncheckedUpdateWithoutProjectInput> = z.object({
  answer_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  question_key: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  section: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  rephrased_question: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  answer_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  distance_to_original_question: z.union([ z.number(),z.lazy(() => FloatFieldUpdateOperationsInputSchema) ]).optional(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AnswerUncheckedUpdateManyWithoutProjectInputSchema: z.ZodType<Prisma.AnswerUncheckedUpdateManyWithoutProjectInput> = z.object({
  answer_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  question_key: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  section: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  rephrased_question: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  answer_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  distance_to_original_question: z.union([ z.number(),z.lazy(() => FloatFieldUpdateOperationsInputSchema) ]).optional(),
  value: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const FileCreateManyFolderInputSchema: z.ZodType<Prisma.FileCreateManyFolderInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int(),
  sharepoint_id: z.string(),
  project_id: z.number().int(),
  source_file_id: z.number().int().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional(),
  chain_of_thought_uuid: z.string().optional().nullable()
}).strict();

export const FolderCreateManyParentInputSchema: z.ZodType<Prisma.FolderCreateManyParentInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  sharepoint_id: z.string(),
  project_id: z.number().int(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const FileUpdateWithoutFolderInputSchema: z.ZodType<Prisma.FileUpdateWithoutFolderInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  mime_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  size_bytes: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  source_file_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  project: z.lazy(() => ProjectUpdateOneRequiredWithoutFileNestedInputSchema).optional(),
  chunks: z.lazy(() => TextChunkUpdateManyWithoutFileNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUpdateManyWithoutFileNestedInputSchema).optional(),
  image: z.lazy(() => ImageUpdateManyWithoutFileNestedInputSchema).optional()
}).strict();

export const FileUncheckedUpdateWithoutFolderInputSchema: z.ZodType<Prisma.FileUncheckedUpdateWithoutFolderInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  mime_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  size_bytes: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  source_file_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  chunks: z.lazy(() => TextChunkUncheckedUpdateManyWithoutFileNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedUpdateManyWithoutFileNestedInputSchema).optional(),
  image: z.lazy(() => ImageUncheckedUpdateManyWithoutFileNestedInputSchema).optional()
}).strict();

export const FileUncheckedUpdateManyWithoutFolderInputSchema: z.ZodType<Prisma.FileUncheckedUpdateManyWithoutFolderInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  mime_type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  size_bytes: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  source_file_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
}).strict();

export const FolderUpdateWithoutParentInputSchema: z.ZodType<Prisma.FolderUpdateWithoutParentInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  project: z.lazy(() => ProjectUpdateOneRequiredWithoutFolderNestedInputSchema).optional(),
  files: z.lazy(() => FileUpdateManyWithoutFolderNestedInputSchema).optional(),
  folders: z.lazy(() => FolderUpdateManyWithoutParentNestedInputSchema).optional()
}).strict();

export const FolderUncheckedUpdateWithoutParentInputSchema: z.ZodType<Prisma.FolderUncheckedUpdateWithoutParentInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  files: z.lazy(() => FileUncheckedUpdateManyWithoutFolderNestedInputSchema).optional(),
  folders: z.lazy(() => FolderUncheckedUpdateManyWithoutParentNestedInputSchema).optional()
}).strict();

export const FolderUncheckedUpdateManyWithoutParentInputSchema: z.ZodType<Prisma.FolderUncheckedUpdateManyWithoutParentInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sharepoint_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const DocumentTextCreateManyFileInputSchema: z.ZodType<Prisma.DocumentTextCreateManyFileInput> = z.object({
  id: z.number().int().optional(),
  type: z.string(),
  page_number: z.number().int().optional(),
  project_id: z.number().int(),
  text: z.string(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.number().int().optional().nullable(),
  document_type: z.lazy(() => DocumentTypeSchema).optional().nullable(),
  chain_of_thought_uuid: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const ImageCreateManyFileInputSchema: z.ZodType<Prisma.ImageCreateManyFileInput> = z.object({
  id: z.string().cuid().optional(),
  width: z.number().int(),
  height: z.number().int(),
  is_photo: z.boolean().optional().nullable(),
  image_category: z.string().optional().nullable(),
  upload_source: z.lazy(() => ImageUploadSourceSchema),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const TextChunkUpdateWithoutFileInputSchema: z.ZodType<Prisma.TextChunkUpdateWithoutFileInput> = z.object({
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.lazy(() => TextChunkTypeSchema),z.lazy(() => EnumTextChunkTypeFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  document_text: z.lazy(() => DocumentTextUpdateOneWithoutChunksNestedInputSchema).optional(),
  project: z.lazy(() => ProjectUpdateOneRequiredWithoutText_chunkNestedInputSchema).optional()
}).strict();

export const TextChunkUncheckedUpdateWithoutFileInputSchema: z.ZodType<Prisma.TextChunkUncheckedUpdateWithoutFileInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.lazy(() => TextChunkTypeSchema),z.lazy(() => EnumTextChunkTypeFieldUpdateOperationsInputSchema) ]).optional(),
  document_text_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const TextChunkUncheckedUpdateManyWithoutFileInputSchema: z.ZodType<Prisma.TextChunkUncheckedUpdateManyWithoutFileInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.lazy(() => TextChunkTypeSchema),z.lazy(() => EnumTextChunkTypeFieldUpdateOperationsInputSchema) ]).optional(),
  document_text_id: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const DocumentTextUpdateWithoutFileInputSchema: z.ZodType<Prisma.DocumentTextUpdateWithoutFileInput> = z.object({
  type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  page_number: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  document_type: z.union([ z.lazy(() => DocumentTypeSchema),z.lazy(() => NullableEnumDocumentTypeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  project: z.lazy(() => ProjectUpdateOneRequiredWithoutDocumentTextNestedInputSchema).optional(),
  chunks: z.lazy(() => TextChunkUpdateManyWithoutDocument_textNestedInputSchema).optional()
}).strict();

export const DocumentTextUncheckedUpdateWithoutFileInputSchema: z.ZodType<Prisma.DocumentTextUncheckedUpdateWithoutFileInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  page_number: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  document_type: z.union([ z.lazy(() => DocumentTypeSchema),z.lazy(() => NullableEnumDocumentTypeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  chunks: z.lazy(() => TextChunkUncheckedUpdateManyWithoutDocument_textNestedInputSchema).optional()
}).strict();

export const DocumentTextUncheckedUpdateManyWithoutFileInputSchema: z.ZodType<Prisma.DocumentTextUncheckedUpdateManyWithoutFileInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  page_number: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  data: z.union([ z.lazy(() => JsonNullValueInputSchema),InputJsonValueSchema ]).optional(),
  table_start_page_number: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  document_type: z.union([ z.lazy(() => DocumentTypeSchema),z.lazy(() => NullableEnumDocumentTypeFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  chain_of_thought_uuid: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const ImageUpdateWithoutFileInputSchema: z.ZodType<Prisma.ImageUpdateWithoutFileInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  width: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  height: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  is_photo: z.union([ z.boolean(),z.lazy(() => NullableBoolFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image_category: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  upload_source: z.union([ z.lazy(() => ImageUploadSourceSchema),z.lazy(() => EnumImageUploadSourceFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  logo_for_project: z.lazy(() => ProjectUpdateOneWithoutSeller_logoNestedInputSchema).optional()
}).strict();

export const ImageUncheckedUpdateWithoutFileInputSchema: z.ZodType<Prisma.ImageUncheckedUpdateWithoutFileInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  width: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  height: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  is_photo: z.union([ z.boolean(),z.lazy(() => NullableBoolFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image_category: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  upload_source: z.union([ z.lazy(() => ImageUploadSourceSchema),z.lazy(() => EnumImageUploadSourceFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  logo_for_project: z.lazy(() => ProjectUncheckedUpdateOneWithoutSeller_logoNestedInputSchema).optional()
}).strict();

export const ImageUncheckedUpdateManyWithoutFileInputSchema: z.ZodType<Prisma.ImageUncheckedUpdateManyWithoutFileInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  width: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  height: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  is_photo: z.union([ z.boolean(),z.lazy(() => NullableBoolFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  image_category: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  upload_source: z.union([ z.lazy(() => ImageUploadSourceSchema),z.lazy(() => EnumImageUploadSourceFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const AccountCreateManyUserInputSchema: z.ZodType<Prisma.AccountCreateManyUserInput> = z.object({
  id: z.string().cuid().optional(),
  type: z.string(),
  provider: z.string(),
  providerAccountId: z.string(),
  refresh_token: z.string().optional().nullable(),
  access_token: z.string().optional().nullable(),
  expires_at: z.number().int().optional().nullable(),
  token_type: z.string().optional().nullable(),
  scope: z.string().optional().nullable(),
  id_token: z.string().optional().nullable(),
  session_state: z.string().optional().nullable(),
  refresh_token_expires_in: z.number().int().optional().nullable()
}).strict();

export const SessionCreateManyUserInputSchema: z.ZodType<Prisma.SessionCreateManyUserInput> = z.object({
  id: z.string().cuid().optional(),
  sessionToken: z.string(),
  expires: z.coerce.date()
}).strict();

export const ProjectCreateManyUserInputSchema: z.ZodType<Prisma.ProjectCreateManyUserInput> = z.object({
  id: z.number().int().optional(),
  name: z.string(),
  state: z.lazy(() => ProjectStateSchema).optional(),
  website_url: z.string(),
  seller_logo_id: z.string().optional().nullable(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const CheckoutSessionCreateManyUserInputSchema: z.ZodType<Prisma.CheckoutSessionCreateManyUserInput> = z.object({
  id: z.string().cuid().optional(),
  stripe_session_id: z.string(),
  credited: z.boolean().optional(),
  created_at: z.coerce.date().optional(),
  updated_at: z.coerce.date().optional()
}).strict();

export const AccountUpdateWithoutUserInputSchema: z.ZodType<Prisma.AccountUpdateWithoutUserInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  provider: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerAccountId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  refresh_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  access_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  expires_at: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  token_type: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  scope: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  id_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  session_state: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  refresh_token_expires_in: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
}).strict();

export const AccountUncheckedUpdateWithoutUserInputSchema: z.ZodType<Prisma.AccountUncheckedUpdateWithoutUserInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  provider: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerAccountId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  refresh_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  access_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  expires_at: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  token_type: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  scope: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  id_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  session_state: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  refresh_token_expires_in: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
}).strict();

export const AccountUncheckedUpdateManyWithoutUserInputSchema: z.ZodType<Prisma.AccountUncheckedUpdateManyWithoutUserInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  provider: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  providerAccountId: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  refresh_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  access_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  expires_at: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  token_type: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  scope: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  id_token: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  session_state: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  refresh_token_expires_in: z.union([ z.number().int(),z.lazy(() => NullableIntFieldUpdateOperationsInputSchema) ]).optional().nullable(),
}).strict();

export const SessionUpdateWithoutUserInputSchema: z.ZodType<Prisma.SessionUpdateWithoutUserInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sessionToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  expires: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const SessionUncheckedUpdateWithoutUserInputSchema: z.ZodType<Prisma.SessionUncheckedUpdateWithoutUserInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sessionToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  expires: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const SessionUncheckedUpdateManyWithoutUserInputSchema: z.ZodType<Prisma.SessionUncheckedUpdateManyWithoutUserInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  sessionToken: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  expires: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const ProjectUpdateWithoutUserInputSchema: z.ZodType<Prisma.ProjectUpdateWithoutUserInput> = z.object({
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  seller_logo: z.lazy(() => ImageUpdateOneWithoutLogo_for_projectNestedInputSchema).optional(),
  text_chunk: z.lazy(() => TextChunkUpdateManyWithoutProjectNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUpdateManyWithoutProjectNestedInputSchema).optional(),
  file: z.lazy(() => FileUpdateManyWithoutProjectNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUpdateManyWithoutProjectNestedInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUpdateManyWithoutProjectNestedInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUpdateManyWithoutProjectNestedInputSchema).optional(),
  answers: z.lazy(() => AnswerUpdateManyWithoutProjectNestedInputSchema).optional()
}).strict();

export const ProjectUncheckedUpdateWithoutUserInputSchema: z.ZodType<Prisma.ProjectUncheckedUpdateWithoutUserInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  seller_logo_id: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  text_chunk: z.lazy(() => TextChunkUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  folder: z.lazy(() => FolderUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  file: z.lazy(() => FileUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  documentText: z.lazy(() => DocumentTextUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  genDocSections: z.lazy(() => GenDocSectionUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  metaData: z.lazy(() => MetaDataUncheckedUpdateManyWithoutProjectNestedInputSchema).optional(),
  answers: z.lazy(() => AnswerUncheckedUpdateManyWithoutProjectNestedInputSchema).optional()
}).strict();

export const ProjectUncheckedUpdateManyWithoutUserInputSchema: z.ZodType<Prisma.ProjectUncheckedUpdateManyWithoutUserInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  name: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  state: z.union([ z.lazy(() => ProjectStateSchema),z.lazy(() => EnumProjectStateFieldUpdateOperationsInputSchema) ]).optional(),
  website_url: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  seller_logo_id: z.union([ z.string(),z.lazy(() => NullableStringFieldUpdateOperationsInputSchema) ]).optional().nullable(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const CheckoutSessionUpdateWithoutUserInputSchema: z.ZodType<Prisma.CheckoutSessionUpdateWithoutUserInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  stripe_session_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  credited: z.union([ z.boolean(),z.lazy(() => BoolFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const CheckoutSessionUncheckedUpdateWithoutUserInputSchema: z.ZodType<Prisma.CheckoutSessionUncheckedUpdateWithoutUserInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  stripe_session_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  credited: z.union([ z.boolean(),z.lazy(() => BoolFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const CheckoutSessionUncheckedUpdateManyWithoutUserInputSchema: z.ZodType<Prisma.CheckoutSessionUncheckedUpdateManyWithoutUserInput> = z.object({
  id: z.union([ z.string().cuid(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  stripe_session_id: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  credited: z.union([ z.boolean(),z.lazy(() => BoolFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  updated_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const TextChunkUpdateWithoutDocument_textInputSchema: z.ZodType<Prisma.TextChunkUpdateWithoutDocument_textInput> = z.object({
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.lazy(() => TextChunkTypeSchema),z.lazy(() => EnumTextChunkTypeFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
  file: z.lazy(() => FileUpdateOneRequiredWithoutChunksNestedInputSchema).optional(),
  project: z.lazy(() => ProjectUpdateOneRequiredWithoutText_chunkNestedInputSchema).optional()
}).strict();

export const TextChunkUncheckedUpdateWithoutDocument_textInputSchema: z.ZodType<Prisma.TextChunkUncheckedUpdateWithoutDocument_textInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.lazy(() => TextChunkTypeSchema),z.lazy(() => EnumTextChunkTypeFieldUpdateOperationsInputSchema) ]).optional(),
  file_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

export const TextChunkUncheckedUpdateManyWithoutDocument_textInputSchema: z.ZodType<Prisma.TextChunkUncheckedUpdateManyWithoutDocument_textInput> = z.object({
  id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  text: z.union([ z.string(),z.lazy(() => StringFieldUpdateOperationsInputSchema) ]).optional(),
  type: z.union([ z.lazy(() => TextChunkTypeSchema),z.lazy(() => EnumTextChunkTypeFieldUpdateOperationsInputSchema) ]).optional(),
  file_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  project_id: z.union([ z.number().int(),z.lazy(() => IntFieldUpdateOperationsInputSchema) ]).optional(),
  created_at: z.union([ z.coerce.date(),z.lazy(() => DateTimeFieldUpdateOperationsInputSchema) ]).optional(),
}).strict();

/////////////////////////////////////////
// ARGS
/////////////////////////////////////////

export const TextChunkFindFirstArgsSchema: z.ZodType<Prisma.TextChunkFindFirstArgs> = z.object({
  select: TextChunkSelectSchema.optional(),
  include: TextChunkIncludeSchema.optional(),
  where: TextChunkWhereInputSchema.optional(),
  orderBy: z.union([ TextChunkOrderByWithRelationInputSchema.array(),TextChunkOrderByWithRelationInputSchema ]).optional(),
  cursor: TextChunkWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ TextChunkScalarFieldEnumSchema,TextChunkScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const TextChunkFindFirstOrThrowArgsSchema: z.ZodType<Prisma.TextChunkFindFirstOrThrowArgs> = z.object({
  select: TextChunkSelectSchema.optional(),
  include: TextChunkIncludeSchema.optional(),
  where: TextChunkWhereInputSchema.optional(),
  orderBy: z.union([ TextChunkOrderByWithRelationInputSchema.array(),TextChunkOrderByWithRelationInputSchema ]).optional(),
  cursor: TextChunkWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ TextChunkScalarFieldEnumSchema,TextChunkScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const TextChunkFindManyArgsSchema: z.ZodType<Prisma.TextChunkFindManyArgs> = z.object({
  select: TextChunkSelectSchema.optional(),
  include: TextChunkIncludeSchema.optional(),
  where: TextChunkWhereInputSchema.optional(),
  orderBy: z.union([ TextChunkOrderByWithRelationInputSchema.array(),TextChunkOrderByWithRelationInputSchema ]).optional(),
  cursor: TextChunkWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ TextChunkScalarFieldEnumSchema,TextChunkScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const TextChunkAggregateArgsSchema: z.ZodType<Prisma.TextChunkAggregateArgs> = z.object({
  where: TextChunkWhereInputSchema.optional(),
  orderBy: z.union([ TextChunkOrderByWithRelationInputSchema.array(),TextChunkOrderByWithRelationInputSchema ]).optional(),
  cursor: TextChunkWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const TextChunkGroupByArgsSchema: z.ZodType<Prisma.TextChunkGroupByArgs> = z.object({
  where: TextChunkWhereInputSchema.optional(),
  orderBy: z.union([ TextChunkOrderByWithAggregationInputSchema.array(),TextChunkOrderByWithAggregationInputSchema ]).optional(),
  by: TextChunkScalarFieldEnumSchema.array(),
  having: TextChunkScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const TextChunkFindUniqueArgsSchema: z.ZodType<Prisma.TextChunkFindUniqueArgs> = z.object({
  select: TextChunkSelectSchema.optional(),
  include: TextChunkIncludeSchema.optional(),
  where: TextChunkWhereUniqueInputSchema,
}).strict() ;

export const TextChunkFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.TextChunkFindUniqueOrThrowArgs> = z.object({
  select: TextChunkSelectSchema.optional(),
  include: TextChunkIncludeSchema.optional(),
  where: TextChunkWhereUniqueInputSchema,
}).strict() ;

export const ProjectFindFirstArgsSchema: z.ZodType<Prisma.ProjectFindFirstArgs> = z.object({
  select: ProjectSelectSchema.optional(),
  include: ProjectIncludeSchema.optional(),
  where: ProjectWhereInputSchema.optional(),
  orderBy: z.union([ ProjectOrderByWithRelationInputSchema.array(),ProjectOrderByWithRelationInputSchema ]).optional(),
  cursor: ProjectWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ ProjectScalarFieldEnumSchema,ProjectScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const ProjectFindFirstOrThrowArgsSchema: z.ZodType<Prisma.ProjectFindFirstOrThrowArgs> = z.object({
  select: ProjectSelectSchema.optional(),
  include: ProjectIncludeSchema.optional(),
  where: ProjectWhereInputSchema.optional(),
  orderBy: z.union([ ProjectOrderByWithRelationInputSchema.array(),ProjectOrderByWithRelationInputSchema ]).optional(),
  cursor: ProjectWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ ProjectScalarFieldEnumSchema,ProjectScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const ProjectFindManyArgsSchema: z.ZodType<Prisma.ProjectFindManyArgs> = z.object({
  select: ProjectSelectSchema.optional(),
  include: ProjectIncludeSchema.optional(),
  where: ProjectWhereInputSchema.optional(),
  orderBy: z.union([ ProjectOrderByWithRelationInputSchema.array(),ProjectOrderByWithRelationInputSchema ]).optional(),
  cursor: ProjectWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ ProjectScalarFieldEnumSchema,ProjectScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const ProjectAggregateArgsSchema: z.ZodType<Prisma.ProjectAggregateArgs> = z.object({
  where: ProjectWhereInputSchema.optional(),
  orderBy: z.union([ ProjectOrderByWithRelationInputSchema.array(),ProjectOrderByWithRelationInputSchema ]).optional(),
  cursor: ProjectWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const ProjectGroupByArgsSchema: z.ZodType<Prisma.ProjectGroupByArgs> = z.object({
  where: ProjectWhereInputSchema.optional(),
  orderBy: z.union([ ProjectOrderByWithAggregationInputSchema.array(),ProjectOrderByWithAggregationInputSchema ]).optional(),
  by: ProjectScalarFieldEnumSchema.array(),
  having: ProjectScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const ProjectFindUniqueArgsSchema: z.ZodType<Prisma.ProjectFindUniqueArgs> = z.object({
  select: ProjectSelectSchema.optional(),
  include: ProjectIncludeSchema.optional(),
  where: ProjectWhereUniqueInputSchema,
}).strict() ;

export const ProjectFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.ProjectFindUniqueOrThrowArgs> = z.object({
  select: ProjectSelectSchema.optional(),
  include: ProjectIncludeSchema.optional(),
  where: ProjectWhereUniqueInputSchema,
}).strict() ;

export const FolderFindFirstArgsSchema: z.ZodType<Prisma.FolderFindFirstArgs> = z.object({
  select: FolderSelectSchema.optional(),
  include: FolderIncludeSchema.optional(),
  where: FolderWhereInputSchema.optional(),
  orderBy: z.union([ FolderOrderByWithRelationInputSchema.array(),FolderOrderByWithRelationInputSchema ]).optional(),
  cursor: FolderWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ FolderScalarFieldEnumSchema,FolderScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const FolderFindFirstOrThrowArgsSchema: z.ZodType<Prisma.FolderFindFirstOrThrowArgs> = z.object({
  select: FolderSelectSchema.optional(),
  include: FolderIncludeSchema.optional(),
  where: FolderWhereInputSchema.optional(),
  orderBy: z.union([ FolderOrderByWithRelationInputSchema.array(),FolderOrderByWithRelationInputSchema ]).optional(),
  cursor: FolderWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ FolderScalarFieldEnumSchema,FolderScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const FolderFindManyArgsSchema: z.ZodType<Prisma.FolderFindManyArgs> = z.object({
  select: FolderSelectSchema.optional(),
  include: FolderIncludeSchema.optional(),
  where: FolderWhereInputSchema.optional(),
  orderBy: z.union([ FolderOrderByWithRelationInputSchema.array(),FolderOrderByWithRelationInputSchema ]).optional(),
  cursor: FolderWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ FolderScalarFieldEnumSchema,FolderScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const FolderAggregateArgsSchema: z.ZodType<Prisma.FolderAggregateArgs> = z.object({
  where: FolderWhereInputSchema.optional(),
  orderBy: z.union([ FolderOrderByWithRelationInputSchema.array(),FolderOrderByWithRelationInputSchema ]).optional(),
  cursor: FolderWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const FolderGroupByArgsSchema: z.ZodType<Prisma.FolderGroupByArgs> = z.object({
  where: FolderWhereInputSchema.optional(),
  orderBy: z.union([ FolderOrderByWithAggregationInputSchema.array(),FolderOrderByWithAggregationInputSchema ]).optional(),
  by: FolderScalarFieldEnumSchema.array(),
  having: FolderScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const FolderFindUniqueArgsSchema: z.ZodType<Prisma.FolderFindUniqueArgs> = z.object({
  select: FolderSelectSchema.optional(),
  include: FolderIncludeSchema.optional(),
  where: FolderWhereUniqueInputSchema,
}).strict() ;

export const FolderFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.FolderFindUniqueOrThrowArgs> = z.object({
  select: FolderSelectSchema.optional(),
  include: FolderIncludeSchema.optional(),
  where: FolderWhereUniqueInputSchema,
}).strict() ;

export const FileFindFirstArgsSchema: z.ZodType<Prisma.FileFindFirstArgs> = z.object({
  select: FileSelectSchema.optional(),
  include: FileIncludeSchema.optional(),
  where: FileWhereInputSchema.optional(),
  orderBy: z.union([ FileOrderByWithRelationInputSchema.array(),FileOrderByWithRelationInputSchema ]).optional(),
  cursor: FileWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ FileScalarFieldEnumSchema,FileScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const FileFindFirstOrThrowArgsSchema: z.ZodType<Prisma.FileFindFirstOrThrowArgs> = z.object({
  select: FileSelectSchema.optional(),
  include: FileIncludeSchema.optional(),
  where: FileWhereInputSchema.optional(),
  orderBy: z.union([ FileOrderByWithRelationInputSchema.array(),FileOrderByWithRelationInputSchema ]).optional(),
  cursor: FileWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ FileScalarFieldEnumSchema,FileScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const FileFindManyArgsSchema: z.ZodType<Prisma.FileFindManyArgs> = z.object({
  select: FileSelectSchema.optional(),
  include: FileIncludeSchema.optional(),
  where: FileWhereInputSchema.optional(),
  orderBy: z.union([ FileOrderByWithRelationInputSchema.array(),FileOrderByWithRelationInputSchema ]).optional(),
  cursor: FileWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ FileScalarFieldEnumSchema,FileScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const FileAggregateArgsSchema: z.ZodType<Prisma.FileAggregateArgs> = z.object({
  where: FileWhereInputSchema.optional(),
  orderBy: z.union([ FileOrderByWithRelationInputSchema.array(),FileOrderByWithRelationInputSchema ]).optional(),
  cursor: FileWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const FileGroupByArgsSchema: z.ZodType<Prisma.FileGroupByArgs> = z.object({
  where: FileWhereInputSchema.optional(),
  orderBy: z.union([ FileOrderByWithAggregationInputSchema.array(),FileOrderByWithAggregationInputSchema ]).optional(),
  by: FileScalarFieldEnumSchema.array(),
  having: FileScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const FileFindUniqueArgsSchema: z.ZodType<Prisma.FileFindUniqueArgs> = z.object({
  select: FileSelectSchema.optional(),
  include: FileIncludeSchema.optional(),
  where: FileWhereUniqueInputSchema,
}).strict() ;

export const FileFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.FileFindUniqueOrThrowArgs> = z.object({
  select: FileSelectSchema.optional(),
  include: FileIncludeSchema.optional(),
  where: FileWhereUniqueInputSchema,
}).strict() ;

export const LogEventFindFirstArgsSchema: z.ZodType<Prisma.LogEventFindFirstArgs> = z.object({
  select: LogEventSelectSchema.optional(),
  where: LogEventWhereInputSchema.optional(),
  orderBy: z.union([ LogEventOrderByWithRelationInputSchema.array(),LogEventOrderByWithRelationInputSchema ]).optional(),
  cursor: LogEventWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ LogEventScalarFieldEnumSchema,LogEventScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const LogEventFindFirstOrThrowArgsSchema: z.ZodType<Prisma.LogEventFindFirstOrThrowArgs> = z.object({
  select: LogEventSelectSchema.optional(),
  where: LogEventWhereInputSchema.optional(),
  orderBy: z.union([ LogEventOrderByWithRelationInputSchema.array(),LogEventOrderByWithRelationInputSchema ]).optional(),
  cursor: LogEventWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ LogEventScalarFieldEnumSchema,LogEventScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const LogEventFindManyArgsSchema: z.ZodType<Prisma.LogEventFindManyArgs> = z.object({
  select: LogEventSelectSchema.optional(),
  where: LogEventWhereInputSchema.optional(),
  orderBy: z.union([ LogEventOrderByWithRelationInputSchema.array(),LogEventOrderByWithRelationInputSchema ]).optional(),
  cursor: LogEventWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ LogEventScalarFieldEnumSchema,LogEventScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const LogEventAggregateArgsSchema: z.ZodType<Prisma.LogEventAggregateArgs> = z.object({
  where: LogEventWhereInputSchema.optional(),
  orderBy: z.union([ LogEventOrderByWithRelationInputSchema.array(),LogEventOrderByWithRelationInputSchema ]).optional(),
  cursor: LogEventWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const LogEventGroupByArgsSchema: z.ZodType<Prisma.LogEventGroupByArgs> = z.object({
  where: LogEventWhereInputSchema.optional(),
  orderBy: z.union([ LogEventOrderByWithAggregationInputSchema.array(),LogEventOrderByWithAggregationInputSchema ]).optional(),
  by: LogEventScalarFieldEnumSchema.array(),
  having: LogEventScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const LogEventFindUniqueArgsSchema: z.ZodType<Prisma.LogEventFindUniqueArgs> = z.object({
  select: LogEventSelectSchema.optional(),
  where: LogEventWhereUniqueInputSchema,
}).strict() ;

export const LogEventFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.LogEventFindUniqueOrThrowArgs> = z.object({
  select: LogEventSelectSchema.optional(),
  where: LogEventWhereUniqueInputSchema,
}).strict() ;

export const AccountFindFirstArgsSchema: z.ZodType<Prisma.AccountFindFirstArgs> = z.object({
  select: AccountSelectSchema.optional(),
  include: AccountIncludeSchema.optional(),
  where: AccountWhereInputSchema.optional(),
  orderBy: z.union([ AccountOrderByWithRelationInputSchema.array(),AccountOrderByWithRelationInputSchema ]).optional(),
  cursor: AccountWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ AccountScalarFieldEnumSchema,AccountScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const AccountFindFirstOrThrowArgsSchema: z.ZodType<Prisma.AccountFindFirstOrThrowArgs> = z.object({
  select: AccountSelectSchema.optional(),
  include: AccountIncludeSchema.optional(),
  where: AccountWhereInputSchema.optional(),
  orderBy: z.union([ AccountOrderByWithRelationInputSchema.array(),AccountOrderByWithRelationInputSchema ]).optional(),
  cursor: AccountWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ AccountScalarFieldEnumSchema,AccountScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const AccountFindManyArgsSchema: z.ZodType<Prisma.AccountFindManyArgs> = z.object({
  select: AccountSelectSchema.optional(),
  include: AccountIncludeSchema.optional(),
  where: AccountWhereInputSchema.optional(),
  orderBy: z.union([ AccountOrderByWithRelationInputSchema.array(),AccountOrderByWithRelationInputSchema ]).optional(),
  cursor: AccountWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ AccountScalarFieldEnumSchema,AccountScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const AccountAggregateArgsSchema: z.ZodType<Prisma.AccountAggregateArgs> = z.object({
  where: AccountWhereInputSchema.optional(),
  orderBy: z.union([ AccountOrderByWithRelationInputSchema.array(),AccountOrderByWithRelationInputSchema ]).optional(),
  cursor: AccountWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const AccountGroupByArgsSchema: z.ZodType<Prisma.AccountGroupByArgs> = z.object({
  where: AccountWhereInputSchema.optional(),
  orderBy: z.union([ AccountOrderByWithAggregationInputSchema.array(),AccountOrderByWithAggregationInputSchema ]).optional(),
  by: AccountScalarFieldEnumSchema.array(),
  having: AccountScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const AccountFindUniqueArgsSchema: z.ZodType<Prisma.AccountFindUniqueArgs> = z.object({
  select: AccountSelectSchema.optional(),
  include: AccountIncludeSchema.optional(),
  where: AccountWhereUniqueInputSchema,
}).strict() ;

export const AccountFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.AccountFindUniqueOrThrowArgs> = z.object({
  select: AccountSelectSchema.optional(),
  include: AccountIncludeSchema.optional(),
  where: AccountWhereUniqueInputSchema,
}).strict() ;

export const SessionFindFirstArgsSchema: z.ZodType<Prisma.SessionFindFirstArgs> = z.object({
  select: SessionSelectSchema.optional(),
  include: SessionIncludeSchema.optional(),
  where: SessionWhereInputSchema.optional(),
  orderBy: z.union([ SessionOrderByWithRelationInputSchema.array(),SessionOrderByWithRelationInputSchema ]).optional(),
  cursor: SessionWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ SessionScalarFieldEnumSchema,SessionScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const SessionFindFirstOrThrowArgsSchema: z.ZodType<Prisma.SessionFindFirstOrThrowArgs> = z.object({
  select: SessionSelectSchema.optional(),
  include: SessionIncludeSchema.optional(),
  where: SessionWhereInputSchema.optional(),
  orderBy: z.union([ SessionOrderByWithRelationInputSchema.array(),SessionOrderByWithRelationInputSchema ]).optional(),
  cursor: SessionWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ SessionScalarFieldEnumSchema,SessionScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const SessionFindManyArgsSchema: z.ZodType<Prisma.SessionFindManyArgs> = z.object({
  select: SessionSelectSchema.optional(),
  include: SessionIncludeSchema.optional(),
  where: SessionWhereInputSchema.optional(),
  orderBy: z.union([ SessionOrderByWithRelationInputSchema.array(),SessionOrderByWithRelationInputSchema ]).optional(),
  cursor: SessionWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ SessionScalarFieldEnumSchema,SessionScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const SessionAggregateArgsSchema: z.ZodType<Prisma.SessionAggregateArgs> = z.object({
  where: SessionWhereInputSchema.optional(),
  orderBy: z.union([ SessionOrderByWithRelationInputSchema.array(),SessionOrderByWithRelationInputSchema ]).optional(),
  cursor: SessionWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const SessionGroupByArgsSchema: z.ZodType<Prisma.SessionGroupByArgs> = z.object({
  where: SessionWhereInputSchema.optional(),
  orderBy: z.union([ SessionOrderByWithAggregationInputSchema.array(),SessionOrderByWithAggregationInputSchema ]).optional(),
  by: SessionScalarFieldEnumSchema.array(),
  having: SessionScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const SessionFindUniqueArgsSchema: z.ZodType<Prisma.SessionFindUniqueArgs> = z.object({
  select: SessionSelectSchema.optional(),
  include: SessionIncludeSchema.optional(),
  where: SessionWhereUniqueInputSchema,
}).strict() ;

export const SessionFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.SessionFindUniqueOrThrowArgs> = z.object({
  select: SessionSelectSchema.optional(),
  include: SessionIncludeSchema.optional(),
  where: SessionWhereUniqueInputSchema,
}).strict() ;

export const UserFindFirstArgsSchema: z.ZodType<Prisma.UserFindFirstArgs> = z.object({
  select: UserSelectSchema.optional(),
  include: UserIncludeSchema.optional(),
  where: UserWhereInputSchema.optional(),
  orderBy: z.union([ UserOrderByWithRelationInputSchema.array(),UserOrderByWithRelationInputSchema ]).optional(),
  cursor: UserWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ UserScalarFieldEnumSchema,UserScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const UserFindFirstOrThrowArgsSchema: z.ZodType<Prisma.UserFindFirstOrThrowArgs> = z.object({
  select: UserSelectSchema.optional(),
  include: UserIncludeSchema.optional(),
  where: UserWhereInputSchema.optional(),
  orderBy: z.union([ UserOrderByWithRelationInputSchema.array(),UserOrderByWithRelationInputSchema ]).optional(),
  cursor: UserWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ UserScalarFieldEnumSchema,UserScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const UserFindManyArgsSchema: z.ZodType<Prisma.UserFindManyArgs> = z.object({
  select: UserSelectSchema.optional(),
  include: UserIncludeSchema.optional(),
  where: UserWhereInputSchema.optional(),
  orderBy: z.union([ UserOrderByWithRelationInputSchema.array(),UserOrderByWithRelationInputSchema ]).optional(),
  cursor: UserWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ UserScalarFieldEnumSchema,UserScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const UserAggregateArgsSchema: z.ZodType<Prisma.UserAggregateArgs> = z.object({
  where: UserWhereInputSchema.optional(),
  orderBy: z.union([ UserOrderByWithRelationInputSchema.array(),UserOrderByWithRelationInputSchema ]).optional(),
  cursor: UserWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const UserGroupByArgsSchema: z.ZodType<Prisma.UserGroupByArgs> = z.object({
  where: UserWhereInputSchema.optional(),
  orderBy: z.union([ UserOrderByWithAggregationInputSchema.array(),UserOrderByWithAggregationInputSchema ]).optional(),
  by: UserScalarFieldEnumSchema.array(),
  having: UserScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const UserFindUniqueArgsSchema: z.ZodType<Prisma.UserFindUniqueArgs> = z.object({
  select: UserSelectSchema.optional(),
  include: UserIncludeSchema.optional(),
  where: UserWhereUniqueInputSchema,
}).strict() ;

export const UserFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.UserFindUniqueOrThrowArgs> = z.object({
  select: UserSelectSchema.optional(),
  include: UserIncludeSchema.optional(),
  where: UserWhereUniqueInputSchema,
}).strict() ;

export const VerificationTokenFindFirstArgsSchema: z.ZodType<Prisma.VerificationTokenFindFirstArgs> = z.object({
  select: VerificationTokenSelectSchema.optional(),
  where: VerificationTokenWhereInputSchema.optional(),
  orderBy: z.union([ VerificationTokenOrderByWithRelationInputSchema.array(),VerificationTokenOrderByWithRelationInputSchema ]).optional(),
  cursor: VerificationTokenWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ VerificationTokenScalarFieldEnumSchema,VerificationTokenScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const VerificationTokenFindFirstOrThrowArgsSchema: z.ZodType<Prisma.VerificationTokenFindFirstOrThrowArgs> = z.object({
  select: VerificationTokenSelectSchema.optional(),
  where: VerificationTokenWhereInputSchema.optional(),
  orderBy: z.union([ VerificationTokenOrderByWithRelationInputSchema.array(),VerificationTokenOrderByWithRelationInputSchema ]).optional(),
  cursor: VerificationTokenWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ VerificationTokenScalarFieldEnumSchema,VerificationTokenScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const VerificationTokenFindManyArgsSchema: z.ZodType<Prisma.VerificationTokenFindManyArgs> = z.object({
  select: VerificationTokenSelectSchema.optional(),
  where: VerificationTokenWhereInputSchema.optional(),
  orderBy: z.union([ VerificationTokenOrderByWithRelationInputSchema.array(),VerificationTokenOrderByWithRelationInputSchema ]).optional(),
  cursor: VerificationTokenWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ VerificationTokenScalarFieldEnumSchema,VerificationTokenScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const VerificationTokenAggregateArgsSchema: z.ZodType<Prisma.VerificationTokenAggregateArgs> = z.object({
  where: VerificationTokenWhereInputSchema.optional(),
  orderBy: z.union([ VerificationTokenOrderByWithRelationInputSchema.array(),VerificationTokenOrderByWithRelationInputSchema ]).optional(),
  cursor: VerificationTokenWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const VerificationTokenGroupByArgsSchema: z.ZodType<Prisma.VerificationTokenGroupByArgs> = z.object({
  where: VerificationTokenWhereInputSchema.optional(),
  orderBy: z.union([ VerificationTokenOrderByWithAggregationInputSchema.array(),VerificationTokenOrderByWithAggregationInputSchema ]).optional(),
  by: VerificationTokenScalarFieldEnumSchema.array(),
  having: VerificationTokenScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const VerificationTokenFindUniqueArgsSchema: z.ZodType<Prisma.VerificationTokenFindUniqueArgs> = z.object({
  select: VerificationTokenSelectSchema.optional(),
  where: VerificationTokenWhereUniqueInputSchema,
}).strict() ;

export const VerificationTokenFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.VerificationTokenFindUniqueOrThrowArgs> = z.object({
  select: VerificationTokenSelectSchema.optional(),
  where: VerificationTokenWhereUniqueInputSchema,
}).strict() ;

export const CheckoutSessionFindFirstArgsSchema: z.ZodType<Prisma.CheckoutSessionFindFirstArgs> = z.object({
  select: CheckoutSessionSelectSchema.optional(),
  include: CheckoutSessionIncludeSchema.optional(),
  where: CheckoutSessionWhereInputSchema.optional(),
  orderBy: z.union([ CheckoutSessionOrderByWithRelationInputSchema.array(),CheckoutSessionOrderByWithRelationInputSchema ]).optional(),
  cursor: CheckoutSessionWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ CheckoutSessionScalarFieldEnumSchema,CheckoutSessionScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const CheckoutSessionFindFirstOrThrowArgsSchema: z.ZodType<Prisma.CheckoutSessionFindFirstOrThrowArgs> = z.object({
  select: CheckoutSessionSelectSchema.optional(),
  include: CheckoutSessionIncludeSchema.optional(),
  where: CheckoutSessionWhereInputSchema.optional(),
  orderBy: z.union([ CheckoutSessionOrderByWithRelationInputSchema.array(),CheckoutSessionOrderByWithRelationInputSchema ]).optional(),
  cursor: CheckoutSessionWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ CheckoutSessionScalarFieldEnumSchema,CheckoutSessionScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const CheckoutSessionFindManyArgsSchema: z.ZodType<Prisma.CheckoutSessionFindManyArgs> = z.object({
  select: CheckoutSessionSelectSchema.optional(),
  include: CheckoutSessionIncludeSchema.optional(),
  where: CheckoutSessionWhereInputSchema.optional(),
  orderBy: z.union([ CheckoutSessionOrderByWithRelationInputSchema.array(),CheckoutSessionOrderByWithRelationInputSchema ]).optional(),
  cursor: CheckoutSessionWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ CheckoutSessionScalarFieldEnumSchema,CheckoutSessionScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const CheckoutSessionAggregateArgsSchema: z.ZodType<Prisma.CheckoutSessionAggregateArgs> = z.object({
  where: CheckoutSessionWhereInputSchema.optional(),
  orderBy: z.union([ CheckoutSessionOrderByWithRelationInputSchema.array(),CheckoutSessionOrderByWithRelationInputSchema ]).optional(),
  cursor: CheckoutSessionWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const CheckoutSessionGroupByArgsSchema: z.ZodType<Prisma.CheckoutSessionGroupByArgs> = z.object({
  where: CheckoutSessionWhereInputSchema.optional(),
  orderBy: z.union([ CheckoutSessionOrderByWithAggregationInputSchema.array(),CheckoutSessionOrderByWithAggregationInputSchema ]).optional(),
  by: CheckoutSessionScalarFieldEnumSchema.array(),
  having: CheckoutSessionScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const CheckoutSessionFindUniqueArgsSchema: z.ZodType<Prisma.CheckoutSessionFindUniqueArgs> = z.object({
  select: CheckoutSessionSelectSchema.optional(),
  include: CheckoutSessionIncludeSchema.optional(),
  where: CheckoutSessionWhereUniqueInputSchema,
}).strict() ;

export const CheckoutSessionFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.CheckoutSessionFindUniqueOrThrowArgs> = z.object({
  select: CheckoutSessionSelectSchema.optional(),
  include: CheckoutSessionIncludeSchema.optional(),
  where: CheckoutSessionWhereUniqueInputSchema,
}).strict() ;

export const DocumentTextFindFirstArgsSchema: z.ZodType<Prisma.DocumentTextFindFirstArgs> = z.object({
  select: DocumentTextSelectSchema.optional(),
  include: DocumentTextIncludeSchema.optional(),
  where: DocumentTextWhereInputSchema.optional(),
  orderBy: z.union([ DocumentTextOrderByWithRelationInputSchema.array(),DocumentTextOrderByWithRelationInputSchema ]).optional(),
  cursor: DocumentTextWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ DocumentTextScalarFieldEnumSchema,DocumentTextScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const DocumentTextFindFirstOrThrowArgsSchema: z.ZodType<Prisma.DocumentTextFindFirstOrThrowArgs> = z.object({
  select: DocumentTextSelectSchema.optional(),
  include: DocumentTextIncludeSchema.optional(),
  where: DocumentTextWhereInputSchema.optional(),
  orderBy: z.union([ DocumentTextOrderByWithRelationInputSchema.array(),DocumentTextOrderByWithRelationInputSchema ]).optional(),
  cursor: DocumentTextWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ DocumentTextScalarFieldEnumSchema,DocumentTextScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const DocumentTextFindManyArgsSchema: z.ZodType<Prisma.DocumentTextFindManyArgs> = z.object({
  select: DocumentTextSelectSchema.optional(),
  include: DocumentTextIncludeSchema.optional(),
  where: DocumentTextWhereInputSchema.optional(),
  orderBy: z.union([ DocumentTextOrderByWithRelationInputSchema.array(),DocumentTextOrderByWithRelationInputSchema ]).optional(),
  cursor: DocumentTextWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ DocumentTextScalarFieldEnumSchema,DocumentTextScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const DocumentTextAggregateArgsSchema: z.ZodType<Prisma.DocumentTextAggregateArgs> = z.object({
  where: DocumentTextWhereInputSchema.optional(),
  orderBy: z.union([ DocumentTextOrderByWithRelationInputSchema.array(),DocumentTextOrderByWithRelationInputSchema ]).optional(),
  cursor: DocumentTextWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const DocumentTextGroupByArgsSchema: z.ZodType<Prisma.DocumentTextGroupByArgs> = z.object({
  where: DocumentTextWhereInputSchema.optional(),
  orderBy: z.union([ DocumentTextOrderByWithAggregationInputSchema.array(),DocumentTextOrderByWithAggregationInputSchema ]).optional(),
  by: DocumentTextScalarFieldEnumSchema.array(),
  having: DocumentTextScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const DocumentTextFindUniqueArgsSchema: z.ZodType<Prisma.DocumentTextFindUniqueArgs> = z.object({
  select: DocumentTextSelectSchema.optional(),
  include: DocumentTextIncludeSchema.optional(),
  where: DocumentTextWhereUniqueInputSchema,
}).strict() ;

export const DocumentTextFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.DocumentTextFindUniqueOrThrowArgs> = z.object({
  select: DocumentTextSelectSchema.optional(),
  include: DocumentTextIncludeSchema.optional(),
  where: DocumentTextWhereUniqueInputSchema,
}).strict() ;

export const MetaDataFindFirstArgsSchema: z.ZodType<Prisma.MetaDataFindFirstArgs> = z.object({
  select: MetaDataSelectSchema.optional(),
  include: MetaDataIncludeSchema.optional(),
  where: MetaDataWhereInputSchema.optional(),
  orderBy: z.union([ MetaDataOrderByWithRelationInputSchema.array(),MetaDataOrderByWithRelationInputSchema ]).optional(),
  cursor: MetaDataWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ MetaDataScalarFieldEnumSchema,MetaDataScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const MetaDataFindFirstOrThrowArgsSchema: z.ZodType<Prisma.MetaDataFindFirstOrThrowArgs> = z.object({
  select: MetaDataSelectSchema.optional(),
  include: MetaDataIncludeSchema.optional(),
  where: MetaDataWhereInputSchema.optional(),
  orderBy: z.union([ MetaDataOrderByWithRelationInputSchema.array(),MetaDataOrderByWithRelationInputSchema ]).optional(),
  cursor: MetaDataWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ MetaDataScalarFieldEnumSchema,MetaDataScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const MetaDataFindManyArgsSchema: z.ZodType<Prisma.MetaDataFindManyArgs> = z.object({
  select: MetaDataSelectSchema.optional(),
  include: MetaDataIncludeSchema.optional(),
  where: MetaDataWhereInputSchema.optional(),
  orderBy: z.union([ MetaDataOrderByWithRelationInputSchema.array(),MetaDataOrderByWithRelationInputSchema ]).optional(),
  cursor: MetaDataWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ MetaDataScalarFieldEnumSchema,MetaDataScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const MetaDataAggregateArgsSchema: z.ZodType<Prisma.MetaDataAggregateArgs> = z.object({
  where: MetaDataWhereInputSchema.optional(),
  orderBy: z.union([ MetaDataOrderByWithRelationInputSchema.array(),MetaDataOrderByWithRelationInputSchema ]).optional(),
  cursor: MetaDataWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const MetaDataGroupByArgsSchema: z.ZodType<Prisma.MetaDataGroupByArgs> = z.object({
  where: MetaDataWhereInputSchema.optional(),
  orderBy: z.union([ MetaDataOrderByWithAggregationInputSchema.array(),MetaDataOrderByWithAggregationInputSchema ]).optional(),
  by: MetaDataScalarFieldEnumSchema.array(),
  having: MetaDataScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const MetaDataFindUniqueArgsSchema: z.ZodType<Prisma.MetaDataFindUniqueArgs> = z.object({
  select: MetaDataSelectSchema.optional(),
  include: MetaDataIncludeSchema.optional(),
  where: MetaDataWhereUniqueInputSchema,
}).strict() ;

export const MetaDataFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.MetaDataFindUniqueOrThrowArgs> = z.object({
  select: MetaDataSelectSchema.optional(),
  include: MetaDataIncludeSchema.optional(),
  where: MetaDataWhereUniqueInputSchema,
}).strict() ;

export const UserSettingFindFirstArgsSchema: z.ZodType<Prisma.UserSettingFindFirstArgs> = z.object({
  select: UserSettingSelectSchema.optional(),
  where: UserSettingWhereInputSchema.optional(),
  orderBy: z.union([ UserSettingOrderByWithRelationInputSchema.array(),UserSettingOrderByWithRelationInputSchema ]).optional(),
  cursor: UserSettingWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ UserSettingScalarFieldEnumSchema,UserSettingScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const UserSettingFindFirstOrThrowArgsSchema: z.ZodType<Prisma.UserSettingFindFirstOrThrowArgs> = z.object({
  select: UserSettingSelectSchema.optional(),
  where: UserSettingWhereInputSchema.optional(),
  orderBy: z.union([ UserSettingOrderByWithRelationInputSchema.array(),UserSettingOrderByWithRelationInputSchema ]).optional(),
  cursor: UserSettingWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ UserSettingScalarFieldEnumSchema,UserSettingScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const UserSettingFindManyArgsSchema: z.ZodType<Prisma.UserSettingFindManyArgs> = z.object({
  select: UserSettingSelectSchema.optional(),
  where: UserSettingWhereInputSchema.optional(),
  orderBy: z.union([ UserSettingOrderByWithRelationInputSchema.array(),UserSettingOrderByWithRelationInputSchema ]).optional(),
  cursor: UserSettingWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ UserSettingScalarFieldEnumSchema,UserSettingScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const UserSettingAggregateArgsSchema: z.ZodType<Prisma.UserSettingAggregateArgs> = z.object({
  where: UserSettingWhereInputSchema.optional(),
  orderBy: z.union([ UserSettingOrderByWithRelationInputSchema.array(),UserSettingOrderByWithRelationInputSchema ]).optional(),
  cursor: UserSettingWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const UserSettingGroupByArgsSchema: z.ZodType<Prisma.UserSettingGroupByArgs> = z.object({
  where: UserSettingWhereInputSchema.optional(),
  orderBy: z.union([ UserSettingOrderByWithAggregationInputSchema.array(),UserSettingOrderByWithAggregationInputSchema ]).optional(),
  by: UserSettingScalarFieldEnumSchema.array(),
  having: UserSettingScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const UserSettingFindUniqueArgsSchema: z.ZodType<Prisma.UserSettingFindUniqueArgs> = z.object({
  select: UserSettingSelectSchema.optional(),
  where: UserSettingWhereUniqueInputSchema,
}).strict() ;

export const UserSettingFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.UserSettingFindUniqueOrThrowArgs> = z.object({
  select: UserSettingSelectSchema.optional(),
  where: UserSettingWhereUniqueInputSchema,
}).strict() ;

export const GenDocSectionFindFirstArgsSchema: z.ZodType<Prisma.GenDocSectionFindFirstArgs> = z.object({
  select: GenDocSectionSelectSchema.optional(),
  include: GenDocSectionIncludeSchema.optional(),
  where: GenDocSectionWhereInputSchema.optional(),
  orderBy: z.union([ GenDocSectionOrderByWithRelationInputSchema.array(),GenDocSectionOrderByWithRelationInputSchema ]).optional(),
  cursor: GenDocSectionWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ GenDocSectionScalarFieldEnumSchema,GenDocSectionScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const GenDocSectionFindFirstOrThrowArgsSchema: z.ZodType<Prisma.GenDocSectionFindFirstOrThrowArgs> = z.object({
  select: GenDocSectionSelectSchema.optional(),
  include: GenDocSectionIncludeSchema.optional(),
  where: GenDocSectionWhereInputSchema.optional(),
  orderBy: z.union([ GenDocSectionOrderByWithRelationInputSchema.array(),GenDocSectionOrderByWithRelationInputSchema ]).optional(),
  cursor: GenDocSectionWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ GenDocSectionScalarFieldEnumSchema,GenDocSectionScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const GenDocSectionFindManyArgsSchema: z.ZodType<Prisma.GenDocSectionFindManyArgs> = z.object({
  select: GenDocSectionSelectSchema.optional(),
  include: GenDocSectionIncludeSchema.optional(),
  where: GenDocSectionWhereInputSchema.optional(),
  orderBy: z.union([ GenDocSectionOrderByWithRelationInputSchema.array(),GenDocSectionOrderByWithRelationInputSchema ]).optional(),
  cursor: GenDocSectionWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ GenDocSectionScalarFieldEnumSchema,GenDocSectionScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const GenDocSectionAggregateArgsSchema: z.ZodType<Prisma.GenDocSectionAggregateArgs> = z.object({
  where: GenDocSectionWhereInputSchema.optional(),
  orderBy: z.union([ GenDocSectionOrderByWithRelationInputSchema.array(),GenDocSectionOrderByWithRelationInputSchema ]).optional(),
  cursor: GenDocSectionWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const GenDocSectionGroupByArgsSchema: z.ZodType<Prisma.GenDocSectionGroupByArgs> = z.object({
  where: GenDocSectionWhereInputSchema.optional(),
  orderBy: z.union([ GenDocSectionOrderByWithAggregationInputSchema.array(),GenDocSectionOrderByWithAggregationInputSchema ]).optional(),
  by: GenDocSectionScalarFieldEnumSchema.array(),
  having: GenDocSectionScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const GenDocSectionFindUniqueArgsSchema: z.ZodType<Prisma.GenDocSectionFindUniqueArgs> = z.object({
  select: GenDocSectionSelectSchema.optional(),
  include: GenDocSectionIncludeSchema.optional(),
  where: GenDocSectionWhereUniqueInputSchema,
}).strict() ;

export const GenDocSectionFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.GenDocSectionFindUniqueOrThrowArgs> = z.object({
  select: GenDocSectionSelectSchema.optional(),
  include: GenDocSectionIncludeSchema.optional(),
  where: GenDocSectionWhereUniqueInputSchema,
}).strict() ;

export const AICallFindFirstArgsSchema: z.ZodType<Prisma.AICallFindFirstArgs> = z.object({
  select: AICallSelectSchema.optional(),
  where: AICallWhereInputSchema.optional(),
  orderBy: z.union([ AICallOrderByWithRelationInputSchema.array(),AICallOrderByWithRelationInputSchema ]).optional(),
  cursor: AICallWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ AICallScalarFieldEnumSchema,AICallScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const AICallFindFirstOrThrowArgsSchema: z.ZodType<Prisma.AICallFindFirstOrThrowArgs> = z.object({
  select: AICallSelectSchema.optional(),
  where: AICallWhereInputSchema.optional(),
  orderBy: z.union([ AICallOrderByWithRelationInputSchema.array(),AICallOrderByWithRelationInputSchema ]).optional(),
  cursor: AICallWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ AICallScalarFieldEnumSchema,AICallScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const AICallFindManyArgsSchema: z.ZodType<Prisma.AICallFindManyArgs> = z.object({
  select: AICallSelectSchema.optional(),
  where: AICallWhereInputSchema.optional(),
  orderBy: z.union([ AICallOrderByWithRelationInputSchema.array(),AICallOrderByWithRelationInputSchema ]).optional(),
  cursor: AICallWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ AICallScalarFieldEnumSchema,AICallScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const AICallAggregateArgsSchema: z.ZodType<Prisma.AICallAggregateArgs> = z.object({
  where: AICallWhereInputSchema.optional(),
  orderBy: z.union([ AICallOrderByWithRelationInputSchema.array(),AICallOrderByWithRelationInputSchema ]).optional(),
  cursor: AICallWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const AICallGroupByArgsSchema: z.ZodType<Prisma.AICallGroupByArgs> = z.object({
  where: AICallWhereInputSchema.optional(),
  orderBy: z.union([ AICallOrderByWithAggregationInputSchema.array(),AICallOrderByWithAggregationInputSchema ]).optional(),
  by: AICallScalarFieldEnumSchema.array(),
  having: AICallScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const AICallFindUniqueArgsSchema: z.ZodType<Prisma.AICallFindUniqueArgs> = z.object({
  select: AICallSelectSchema.optional(),
  where: AICallWhereUniqueInputSchema,
}).strict() ;

export const AICallFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.AICallFindUniqueOrThrowArgs> = z.object({
  select: AICallSelectSchema.optional(),
  where: AICallWhereUniqueInputSchema,
}).strict() ;

export const AnswerFindFirstArgsSchema: z.ZodType<Prisma.AnswerFindFirstArgs> = z.object({
  select: AnswerSelectSchema.optional(),
  include: AnswerIncludeSchema.optional(),
  where: AnswerWhereInputSchema.optional(),
  orderBy: z.union([ AnswerOrderByWithRelationInputSchema.array(),AnswerOrderByWithRelationInputSchema ]).optional(),
  cursor: AnswerWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ AnswerScalarFieldEnumSchema,AnswerScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const AnswerFindFirstOrThrowArgsSchema: z.ZodType<Prisma.AnswerFindFirstOrThrowArgs> = z.object({
  select: AnswerSelectSchema.optional(),
  include: AnswerIncludeSchema.optional(),
  where: AnswerWhereInputSchema.optional(),
  orderBy: z.union([ AnswerOrderByWithRelationInputSchema.array(),AnswerOrderByWithRelationInputSchema ]).optional(),
  cursor: AnswerWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ AnswerScalarFieldEnumSchema,AnswerScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const AnswerFindManyArgsSchema: z.ZodType<Prisma.AnswerFindManyArgs> = z.object({
  select: AnswerSelectSchema.optional(),
  include: AnswerIncludeSchema.optional(),
  where: AnswerWhereInputSchema.optional(),
  orderBy: z.union([ AnswerOrderByWithRelationInputSchema.array(),AnswerOrderByWithRelationInputSchema ]).optional(),
  cursor: AnswerWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ AnswerScalarFieldEnumSchema,AnswerScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const AnswerAggregateArgsSchema: z.ZodType<Prisma.AnswerAggregateArgs> = z.object({
  where: AnswerWhereInputSchema.optional(),
  orderBy: z.union([ AnswerOrderByWithRelationInputSchema.array(),AnswerOrderByWithRelationInputSchema ]).optional(),
  cursor: AnswerWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const AnswerGroupByArgsSchema: z.ZodType<Prisma.AnswerGroupByArgs> = z.object({
  where: AnswerWhereInputSchema.optional(),
  orderBy: z.union([ AnswerOrderByWithAggregationInputSchema.array(),AnswerOrderByWithAggregationInputSchema ]).optional(),
  by: AnswerScalarFieldEnumSchema.array(),
  having: AnswerScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const AnswerFindUniqueArgsSchema: z.ZodType<Prisma.AnswerFindUniqueArgs> = z.object({
  select: AnswerSelectSchema.optional(),
  include: AnswerIncludeSchema.optional(),
  where: AnswerWhereUniqueInputSchema,
}).strict() ;

export const AnswerFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.AnswerFindUniqueOrThrowArgs> = z.object({
  select: AnswerSelectSchema.optional(),
  include: AnswerIncludeSchema.optional(),
  where: AnswerWhereUniqueInputSchema,
}).strict() ;

export const ImageFindFirstArgsSchema: z.ZodType<Prisma.ImageFindFirstArgs> = z.object({
  select: ImageSelectSchema.optional(),
  include: ImageIncludeSchema.optional(),
  where: ImageWhereInputSchema.optional(),
  orderBy: z.union([ ImageOrderByWithRelationInputSchema.array(),ImageOrderByWithRelationInputSchema ]).optional(),
  cursor: ImageWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ ImageScalarFieldEnumSchema,ImageScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const ImageFindFirstOrThrowArgsSchema: z.ZodType<Prisma.ImageFindFirstOrThrowArgs> = z.object({
  select: ImageSelectSchema.optional(),
  include: ImageIncludeSchema.optional(),
  where: ImageWhereInputSchema.optional(),
  orderBy: z.union([ ImageOrderByWithRelationInputSchema.array(),ImageOrderByWithRelationInputSchema ]).optional(),
  cursor: ImageWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ ImageScalarFieldEnumSchema,ImageScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const ImageFindManyArgsSchema: z.ZodType<Prisma.ImageFindManyArgs> = z.object({
  select: ImageSelectSchema.optional(),
  include: ImageIncludeSchema.optional(),
  where: ImageWhereInputSchema.optional(),
  orderBy: z.union([ ImageOrderByWithRelationInputSchema.array(),ImageOrderByWithRelationInputSchema ]).optional(),
  cursor: ImageWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
  distinct: z.union([ ImageScalarFieldEnumSchema,ImageScalarFieldEnumSchema.array() ]).optional(),
}).strict() ;

export const ImageAggregateArgsSchema: z.ZodType<Prisma.ImageAggregateArgs> = z.object({
  where: ImageWhereInputSchema.optional(),
  orderBy: z.union([ ImageOrderByWithRelationInputSchema.array(),ImageOrderByWithRelationInputSchema ]).optional(),
  cursor: ImageWhereUniqueInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const ImageGroupByArgsSchema: z.ZodType<Prisma.ImageGroupByArgs> = z.object({
  where: ImageWhereInputSchema.optional(),
  orderBy: z.union([ ImageOrderByWithAggregationInputSchema.array(),ImageOrderByWithAggregationInputSchema ]).optional(),
  by: ImageScalarFieldEnumSchema.array(),
  having: ImageScalarWhereWithAggregatesInputSchema.optional(),
  take: z.number().optional(),
  skip: z.number().optional(),
}).strict() ;

export const ImageFindUniqueArgsSchema: z.ZodType<Prisma.ImageFindUniqueArgs> = z.object({
  select: ImageSelectSchema.optional(),
  include: ImageIncludeSchema.optional(),
  where: ImageWhereUniqueInputSchema,
}).strict() ;

export const ImageFindUniqueOrThrowArgsSchema: z.ZodType<Prisma.ImageFindUniqueOrThrowArgs> = z.object({
  select: ImageSelectSchema.optional(),
  include: ImageIncludeSchema.optional(),
  where: ImageWhereUniqueInputSchema,
}).strict() ;

export const TextChunkDeleteArgsSchema: z.ZodType<Prisma.TextChunkDeleteArgs> = z.object({
  select: TextChunkSelectSchema.optional(),
  include: TextChunkIncludeSchema.optional(),
  where: TextChunkWhereUniqueInputSchema,
}).strict() ;

export const TextChunkUpdateArgsSchema: z.ZodType<Prisma.TextChunkUpdateArgs> = z.object({
  select: TextChunkSelectSchema.optional(),
  include: TextChunkIncludeSchema.optional(),
  data: z.union([ TextChunkUpdateInputSchema,TextChunkUncheckedUpdateInputSchema ]),
  where: TextChunkWhereUniqueInputSchema,
}).strict() ;

export const TextChunkUpdateManyArgsSchema: z.ZodType<Prisma.TextChunkUpdateManyArgs> = z.object({
  data: z.union([ TextChunkUpdateManyMutationInputSchema,TextChunkUncheckedUpdateManyInputSchema ]),
  where: TextChunkWhereInputSchema.optional(),
}).strict() ;

export const TextChunkDeleteManyArgsSchema: z.ZodType<Prisma.TextChunkDeleteManyArgs> = z.object({
  where: TextChunkWhereInputSchema.optional(),
}).strict() ;

export const ProjectCreateArgsSchema: z.ZodType<Prisma.ProjectCreateArgs> = z.object({
  select: ProjectSelectSchema.optional(),
  include: ProjectIncludeSchema.optional(),
  data: z.union([ ProjectCreateInputSchema,ProjectUncheckedCreateInputSchema ]),
}).strict() ;

export const ProjectUpsertArgsSchema: z.ZodType<Prisma.ProjectUpsertArgs> = z.object({
  select: ProjectSelectSchema.optional(),
  include: ProjectIncludeSchema.optional(),
  where: ProjectWhereUniqueInputSchema,
  create: z.union([ ProjectCreateInputSchema,ProjectUncheckedCreateInputSchema ]),
  update: z.union([ ProjectUpdateInputSchema,ProjectUncheckedUpdateInputSchema ]),
}).strict() ;

export const ProjectCreateManyArgsSchema: z.ZodType<Prisma.ProjectCreateManyArgs> = z.object({
  data: z.union([ ProjectCreateManyInputSchema,ProjectCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const ProjectCreateManyAndReturnArgsSchema: z.ZodType<Prisma.ProjectCreateManyAndReturnArgs> = z.object({
  data: z.union([ ProjectCreateManyInputSchema,ProjectCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const ProjectDeleteArgsSchema: z.ZodType<Prisma.ProjectDeleteArgs> = z.object({
  select: ProjectSelectSchema.optional(),
  include: ProjectIncludeSchema.optional(),
  where: ProjectWhereUniqueInputSchema,
}).strict() ;

export const ProjectUpdateArgsSchema: z.ZodType<Prisma.ProjectUpdateArgs> = z.object({
  select: ProjectSelectSchema.optional(),
  include: ProjectIncludeSchema.optional(),
  data: z.union([ ProjectUpdateInputSchema,ProjectUncheckedUpdateInputSchema ]),
  where: ProjectWhereUniqueInputSchema,
}).strict() ;

export const ProjectUpdateManyArgsSchema: z.ZodType<Prisma.ProjectUpdateManyArgs> = z.object({
  data: z.union([ ProjectUpdateManyMutationInputSchema,ProjectUncheckedUpdateManyInputSchema ]),
  where: ProjectWhereInputSchema.optional(),
}).strict() ;

export const ProjectDeleteManyArgsSchema: z.ZodType<Prisma.ProjectDeleteManyArgs> = z.object({
  where: ProjectWhereInputSchema.optional(),
}).strict() ;

export const FolderCreateArgsSchema: z.ZodType<Prisma.FolderCreateArgs> = z.object({
  select: FolderSelectSchema.optional(),
  include: FolderIncludeSchema.optional(),
  data: z.union([ FolderCreateInputSchema,FolderUncheckedCreateInputSchema ]),
}).strict() ;

export const FolderUpsertArgsSchema: z.ZodType<Prisma.FolderUpsertArgs> = z.object({
  select: FolderSelectSchema.optional(),
  include: FolderIncludeSchema.optional(),
  where: FolderWhereUniqueInputSchema,
  create: z.union([ FolderCreateInputSchema,FolderUncheckedCreateInputSchema ]),
  update: z.union([ FolderUpdateInputSchema,FolderUncheckedUpdateInputSchema ]),
}).strict() ;

export const FolderCreateManyArgsSchema: z.ZodType<Prisma.FolderCreateManyArgs> = z.object({
  data: z.union([ FolderCreateManyInputSchema,FolderCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const FolderCreateManyAndReturnArgsSchema: z.ZodType<Prisma.FolderCreateManyAndReturnArgs> = z.object({
  data: z.union([ FolderCreateManyInputSchema,FolderCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const FolderDeleteArgsSchema: z.ZodType<Prisma.FolderDeleteArgs> = z.object({
  select: FolderSelectSchema.optional(),
  include: FolderIncludeSchema.optional(),
  where: FolderWhereUniqueInputSchema,
}).strict() ;

export const FolderUpdateArgsSchema: z.ZodType<Prisma.FolderUpdateArgs> = z.object({
  select: FolderSelectSchema.optional(),
  include: FolderIncludeSchema.optional(),
  data: z.union([ FolderUpdateInputSchema,FolderUncheckedUpdateInputSchema ]),
  where: FolderWhereUniqueInputSchema,
}).strict() ;

export const FolderUpdateManyArgsSchema: z.ZodType<Prisma.FolderUpdateManyArgs> = z.object({
  data: z.union([ FolderUpdateManyMutationInputSchema,FolderUncheckedUpdateManyInputSchema ]),
  where: FolderWhereInputSchema.optional(),
}).strict() ;

export const FolderDeleteManyArgsSchema: z.ZodType<Prisma.FolderDeleteManyArgs> = z.object({
  where: FolderWhereInputSchema.optional(),
}).strict() ;

export const FileCreateArgsSchema: z.ZodType<Prisma.FileCreateArgs> = z.object({
  select: FileSelectSchema.optional(),
  include: FileIncludeSchema.optional(),
  data: z.union([ FileCreateInputSchema,FileUncheckedCreateInputSchema ]),
}).strict() ;

export const FileUpsertArgsSchema: z.ZodType<Prisma.FileUpsertArgs> = z.object({
  select: FileSelectSchema.optional(),
  include: FileIncludeSchema.optional(),
  where: FileWhereUniqueInputSchema,
  create: z.union([ FileCreateInputSchema,FileUncheckedCreateInputSchema ]),
  update: z.union([ FileUpdateInputSchema,FileUncheckedUpdateInputSchema ]),
}).strict() ;

export const FileCreateManyArgsSchema: z.ZodType<Prisma.FileCreateManyArgs> = z.object({
  data: z.union([ FileCreateManyInputSchema,FileCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const FileCreateManyAndReturnArgsSchema: z.ZodType<Prisma.FileCreateManyAndReturnArgs> = z.object({
  data: z.union([ FileCreateManyInputSchema,FileCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const FileDeleteArgsSchema: z.ZodType<Prisma.FileDeleteArgs> = z.object({
  select: FileSelectSchema.optional(),
  include: FileIncludeSchema.optional(),
  where: FileWhereUniqueInputSchema,
}).strict() ;

export const FileUpdateArgsSchema: z.ZodType<Prisma.FileUpdateArgs> = z.object({
  select: FileSelectSchema.optional(),
  include: FileIncludeSchema.optional(),
  data: z.union([ FileUpdateInputSchema,FileUncheckedUpdateInputSchema ]),
  where: FileWhereUniqueInputSchema,
}).strict() ;

export const FileUpdateManyArgsSchema: z.ZodType<Prisma.FileUpdateManyArgs> = z.object({
  data: z.union([ FileUpdateManyMutationInputSchema,FileUncheckedUpdateManyInputSchema ]),
  where: FileWhereInputSchema.optional(),
}).strict() ;

export const FileDeleteManyArgsSchema: z.ZodType<Prisma.FileDeleteManyArgs> = z.object({
  where: FileWhereInputSchema.optional(),
}).strict() ;

export const LogEventCreateArgsSchema: z.ZodType<Prisma.LogEventCreateArgs> = z.object({
  select: LogEventSelectSchema.optional(),
  data: z.union([ LogEventCreateInputSchema,LogEventUncheckedCreateInputSchema ]),
}).strict() ;

export const LogEventUpsertArgsSchema: z.ZodType<Prisma.LogEventUpsertArgs> = z.object({
  select: LogEventSelectSchema.optional(),
  where: LogEventWhereUniqueInputSchema,
  create: z.union([ LogEventCreateInputSchema,LogEventUncheckedCreateInputSchema ]),
  update: z.union([ LogEventUpdateInputSchema,LogEventUncheckedUpdateInputSchema ]),
}).strict() ;

export const LogEventCreateManyArgsSchema: z.ZodType<Prisma.LogEventCreateManyArgs> = z.object({
  data: z.union([ LogEventCreateManyInputSchema,LogEventCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const LogEventCreateManyAndReturnArgsSchema: z.ZodType<Prisma.LogEventCreateManyAndReturnArgs> = z.object({
  data: z.union([ LogEventCreateManyInputSchema,LogEventCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const LogEventDeleteArgsSchema: z.ZodType<Prisma.LogEventDeleteArgs> = z.object({
  select: LogEventSelectSchema.optional(),
  where: LogEventWhereUniqueInputSchema,
}).strict() ;

export const LogEventUpdateArgsSchema: z.ZodType<Prisma.LogEventUpdateArgs> = z.object({
  select: LogEventSelectSchema.optional(),
  data: z.union([ LogEventUpdateInputSchema,LogEventUncheckedUpdateInputSchema ]),
  where: LogEventWhereUniqueInputSchema,
}).strict() ;

export const LogEventUpdateManyArgsSchema: z.ZodType<Prisma.LogEventUpdateManyArgs> = z.object({
  data: z.union([ LogEventUpdateManyMutationInputSchema,LogEventUncheckedUpdateManyInputSchema ]),
  where: LogEventWhereInputSchema.optional(),
}).strict() ;

export const LogEventDeleteManyArgsSchema: z.ZodType<Prisma.LogEventDeleteManyArgs> = z.object({
  where: LogEventWhereInputSchema.optional(),
}).strict() ;

export const AccountCreateArgsSchema: z.ZodType<Prisma.AccountCreateArgs> = z.object({
  select: AccountSelectSchema.optional(),
  include: AccountIncludeSchema.optional(),
  data: z.union([ AccountCreateInputSchema,AccountUncheckedCreateInputSchema ]),
}).strict() ;

export const AccountUpsertArgsSchema: z.ZodType<Prisma.AccountUpsertArgs> = z.object({
  select: AccountSelectSchema.optional(),
  include: AccountIncludeSchema.optional(),
  where: AccountWhereUniqueInputSchema,
  create: z.union([ AccountCreateInputSchema,AccountUncheckedCreateInputSchema ]),
  update: z.union([ AccountUpdateInputSchema,AccountUncheckedUpdateInputSchema ]),
}).strict() ;

export const AccountCreateManyArgsSchema: z.ZodType<Prisma.AccountCreateManyArgs> = z.object({
  data: z.union([ AccountCreateManyInputSchema,AccountCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const AccountCreateManyAndReturnArgsSchema: z.ZodType<Prisma.AccountCreateManyAndReturnArgs> = z.object({
  data: z.union([ AccountCreateManyInputSchema,AccountCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const AccountDeleteArgsSchema: z.ZodType<Prisma.AccountDeleteArgs> = z.object({
  select: AccountSelectSchema.optional(),
  include: AccountIncludeSchema.optional(),
  where: AccountWhereUniqueInputSchema,
}).strict() ;

export const AccountUpdateArgsSchema: z.ZodType<Prisma.AccountUpdateArgs> = z.object({
  select: AccountSelectSchema.optional(),
  include: AccountIncludeSchema.optional(),
  data: z.union([ AccountUpdateInputSchema,AccountUncheckedUpdateInputSchema ]),
  where: AccountWhereUniqueInputSchema,
}).strict() ;

export const AccountUpdateManyArgsSchema: z.ZodType<Prisma.AccountUpdateManyArgs> = z.object({
  data: z.union([ AccountUpdateManyMutationInputSchema,AccountUncheckedUpdateManyInputSchema ]),
  where: AccountWhereInputSchema.optional(),
}).strict() ;

export const AccountDeleteManyArgsSchema: z.ZodType<Prisma.AccountDeleteManyArgs> = z.object({
  where: AccountWhereInputSchema.optional(),
}).strict() ;

export const SessionCreateArgsSchema: z.ZodType<Prisma.SessionCreateArgs> = z.object({
  select: SessionSelectSchema.optional(),
  include: SessionIncludeSchema.optional(),
  data: z.union([ SessionCreateInputSchema,SessionUncheckedCreateInputSchema ]),
}).strict() ;

export const SessionUpsertArgsSchema: z.ZodType<Prisma.SessionUpsertArgs> = z.object({
  select: SessionSelectSchema.optional(),
  include: SessionIncludeSchema.optional(),
  where: SessionWhereUniqueInputSchema,
  create: z.union([ SessionCreateInputSchema,SessionUncheckedCreateInputSchema ]),
  update: z.union([ SessionUpdateInputSchema,SessionUncheckedUpdateInputSchema ]),
}).strict() ;

export const SessionCreateManyArgsSchema: z.ZodType<Prisma.SessionCreateManyArgs> = z.object({
  data: z.union([ SessionCreateManyInputSchema,SessionCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const SessionCreateManyAndReturnArgsSchema: z.ZodType<Prisma.SessionCreateManyAndReturnArgs> = z.object({
  data: z.union([ SessionCreateManyInputSchema,SessionCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const SessionDeleteArgsSchema: z.ZodType<Prisma.SessionDeleteArgs> = z.object({
  select: SessionSelectSchema.optional(),
  include: SessionIncludeSchema.optional(),
  where: SessionWhereUniqueInputSchema,
}).strict() ;

export const SessionUpdateArgsSchema: z.ZodType<Prisma.SessionUpdateArgs> = z.object({
  select: SessionSelectSchema.optional(),
  include: SessionIncludeSchema.optional(),
  data: z.union([ SessionUpdateInputSchema,SessionUncheckedUpdateInputSchema ]),
  where: SessionWhereUniqueInputSchema,
}).strict() ;

export const SessionUpdateManyArgsSchema: z.ZodType<Prisma.SessionUpdateManyArgs> = z.object({
  data: z.union([ SessionUpdateManyMutationInputSchema,SessionUncheckedUpdateManyInputSchema ]),
  where: SessionWhereInputSchema.optional(),
}).strict() ;

export const SessionDeleteManyArgsSchema: z.ZodType<Prisma.SessionDeleteManyArgs> = z.object({
  where: SessionWhereInputSchema.optional(),
}).strict() ;

export const UserCreateArgsSchema: z.ZodType<Prisma.UserCreateArgs> = z.object({
  select: UserSelectSchema.optional(),
  include: UserIncludeSchema.optional(),
  data: z.union([ UserCreateInputSchema,UserUncheckedCreateInputSchema ]).optional(),
}).strict() ;

export const UserUpsertArgsSchema: z.ZodType<Prisma.UserUpsertArgs> = z.object({
  select: UserSelectSchema.optional(),
  include: UserIncludeSchema.optional(),
  where: UserWhereUniqueInputSchema,
  create: z.union([ UserCreateInputSchema,UserUncheckedCreateInputSchema ]),
  update: z.union([ UserUpdateInputSchema,UserUncheckedUpdateInputSchema ]),
}).strict() ;

export const UserCreateManyArgsSchema: z.ZodType<Prisma.UserCreateManyArgs> = z.object({
  data: z.union([ UserCreateManyInputSchema,UserCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const UserCreateManyAndReturnArgsSchema: z.ZodType<Prisma.UserCreateManyAndReturnArgs> = z.object({
  data: z.union([ UserCreateManyInputSchema,UserCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const UserDeleteArgsSchema: z.ZodType<Prisma.UserDeleteArgs> = z.object({
  select: UserSelectSchema.optional(),
  include: UserIncludeSchema.optional(),
  where: UserWhereUniqueInputSchema,
}).strict() ;

export const UserUpdateArgsSchema: z.ZodType<Prisma.UserUpdateArgs> = z.object({
  select: UserSelectSchema.optional(),
  include: UserIncludeSchema.optional(),
  data: z.union([ UserUpdateInputSchema,UserUncheckedUpdateInputSchema ]),
  where: UserWhereUniqueInputSchema,
}).strict() ;

export const UserUpdateManyArgsSchema: z.ZodType<Prisma.UserUpdateManyArgs> = z.object({
  data: z.union([ UserUpdateManyMutationInputSchema,UserUncheckedUpdateManyInputSchema ]),
  where: UserWhereInputSchema.optional(),
}).strict() ;

export const UserDeleteManyArgsSchema: z.ZodType<Prisma.UserDeleteManyArgs> = z.object({
  where: UserWhereInputSchema.optional(),
}).strict() ;

export const VerificationTokenCreateArgsSchema: z.ZodType<Prisma.VerificationTokenCreateArgs> = z.object({
  select: VerificationTokenSelectSchema.optional(),
  data: z.union([ VerificationTokenCreateInputSchema,VerificationTokenUncheckedCreateInputSchema ]),
}).strict() ;

export const VerificationTokenUpsertArgsSchema: z.ZodType<Prisma.VerificationTokenUpsertArgs> = z.object({
  select: VerificationTokenSelectSchema.optional(),
  where: VerificationTokenWhereUniqueInputSchema,
  create: z.union([ VerificationTokenCreateInputSchema,VerificationTokenUncheckedCreateInputSchema ]),
  update: z.union([ VerificationTokenUpdateInputSchema,VerificationTokenUncheckedUpdateInputSchema ]),
}).strict() ;

export const VerificationTokenCreateManyArgsSchema: z.ZodType<Prisma.VerificationTokenCreateManyArgs> = z.object({
  data: z.union([ VerificationTokenCreateManyInputSchema,VerificationTokenCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const VerificationTokenCreateManyAndReturnArgsSchema: z.ZodType<Prisma.VerificationTokenCreateManyAndReturnArgs> = z.object({
  data: z.union([ VerificationTokenCreateManyInputSchema,VerificationTokenCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const VerificationTokenDeleteArgsSchema: z.ZodType<Prisma.VerificationTokenDeleteArgs> = z.object({
  select: VerificationTokenSelectSchema.optional(),
  where: VerificationTokenWhereUniqueInputSchema,
}).strict() ;

export const VerificationTokenUpdateArgsSchema: z.ZodType<Prisma.VerificationTokenUpdateArgs> = z.object({
  select: VerificationTokenSelectSchema.optional(),
  data: z.union([ VerificationTokenUpdateInputSchema,VerificationTokenUncheckedUpdateInputSchema ]),
  where: VerificationTokenWhereUniqueInputSchema,
}).strict() ;

export const VerificationTokenUpdateManyArgsSchema: z.ZodType<Prisma.VerificationTokenUpdateManyArgs> = z.object({
  data: z.union([ VerificationTokenUpdateManyMutationInputSchema,VerificationTokenUncheckedUpdateManyInputSchema ]),
  where: VerificationTokenWhereInputSchema.optional(),
}).strict() ;

export const VerificationTokenDeleteManyArgsSchema: z.ZodType<Prisma.VerificationTokenDeleteManyArgs> = z.object({
  where: VerificationTokenWhereInputSchema.optional(),
}).strict() ;

export const CheckoutSessionCreateArgsSchema: z.ZodType<Prisma.CheckoutSessionCreateArgs> = z.object({
  select: CheckoutSessionSelectSchema.optional(),
  include: CheckoutSessionIncludeSchema.optional(),
  data: z.union([ CheckoutSessionCreateInputSchema,CheckoutSessionUncheckedCreateInputSchema ]),
}).strict() ;

export const CheckoutSessionUpsertArgsSchema: z.ZodType<Prisma.CheckoutSessionUpsertArgs> = z.object({
  select: CheckoutSessionSelectSchema.optional(),
  include: CheckoutSessionIncludeSchema.optional(),
  where: CheckoutSessionWhereUniqueInputSchema,
  create: z.union([ CheckoutSessionCreateInputSchema,CheckoutSessionUncheckedCreateInputSchema ]),
  update: z.union([ CheckoutSessionUpdateInputSchema,CheckoutSessionUncheckedUpdateInputSchema ]),
}).strict() ;

export const CheckoutSessionCreateManyArgsSchema: z.ZodType<Prisma.CheckoutSessionCreateManyArgs> = z.object({
  data: z.union([ CheckoutSessionCreateManyInputSchema,CheckoutSessionCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const CheckoutSessionCreateManyAndReturnArgsSchema: z.ZodType<Prisma.CheckoutSessionCreateManyAndReturnArgs> = z.object({
  data: z.union([ CheckoutSessionCreateManyInputSchema,CheckoutSessionCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const CheckoutSessionDeleteArgsSchema: z.ZodType<Prisma.CheckoutSessionDeleteArgs> = z.object({
  select: CheckoutSessionSelectSchema.optional(),
  include: CheckoutSessionIncludeSchema.optional(),
  where: CheckoutSessionWhereUniqueInputSchema,
}).strict() ;

export const CheckoutSessionUpdateArgsSchema: z.ZodType<Prisma.CheckoutSessionUpdateArgs> = z.object({
  select: CheckoutSessionSelectSchema.optional(),
  include: CheckoutSessionIncludeSchema.optional(),
  data: z.union([ CheckoutSessionUpdateInputSchema,CheckoutSessionUncheckedUpdateInputSchema ]),
  where: CheckoutSessionWhereUniqueInputSchema,
}).strict() ;

export const CheckoutSessionUpdateManyArgsSchema: z.ZodType<Prisma.CheckoutSessionUpdateManyArgs> = z.object({
  data: z.union([ CheckoutSessionUpdateManyMutationInputSchema,CheckoutSessionUncheckedUpdateManyInputSchema ]),
  where: CheckoutSessionWhereInputSchema.optional(),
}).strict() ;

export const CheckoutSessionDeleteManyArgsSchema: z.ZodType<Prisma.CheckoutSessionDeleteManyArgs> = z.object({
  where: CheckoutSessionWhereInputSchema.optional(),
}).strict() ;

export const DocumentTextCreateArgsSchema: z.ZodType<Prisma.DocumentTextCreateArgs> = z.object({
  select: DocumentTextSelectSchema.optional(),
  include: DocumentTextIncludeSchema.optional(),
  data: z.union([ DocumentTextCreateInputSchema,DocumentTextUncheckedCreateInputSchema ]),
}).strict() ;

export const DocumentTextUpsertArgsSchema: z.ZodType<Prisma.DocumentTextUpsertArgs> = z.object({
  select: DocumentTextSelectSchema.optional(),
  include: DocumentTextIncludeSchema.optional(),
  where: DocumentTextWhereUniqueInputSchema,
  create: z.union([ DocumentTextCreateInputSchema,DocumentTextUncheckedCreateInputSchema ]),
  update: z.union([ DocumentTextUpdateInputSchema,DocumentTextUncheckedUpdateInputSchema ]),
}).strict() ;

export const DocumentTextCreateManyArgsSchema: z.ZodType<Prisma.DocumentTextCreateManyArgs> = z.object({
  data: z.union([ DocumentTextCreateManyInputSchema,DocumentTextCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const DocumentTextCreateManyAndReturnArgsSchema: z.ZodType<Prisma.DocumentTextCreateManyAndReturnArgs> = z.object({
  data: z.union([ DocumentTextCreateManyInputSchema,DocumentTextCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const DocumentTextDeleteArgsSchema: z.ZodType<Prisma.DocumentTextDeleteArgs> = z.object({
  select: DocumentTextSelectSchema.optional(),
  include: DocumentTextIncludeSchema.optional(),
  where: DocumentTextWhereUniqueInputSchema,
}).strict() ;

export const DocumentTextUpdateArgsSchema: z.ZodType<Prisma.DocumentTextUpdateArgs> = z.object({
  select: DocumentTextSelectSchema.optional(),
  include: DocumentTextIncludeSchema.optional(),
  data: z.union([ DocumentTextUpdateInputSchema,DocumentTextUncheckedUpdateInputSchema ]),
  where: DocumentTextWhereUniqueInputSchema,
}).strict() ;

export const DocumentTextUpdateManyArgsSchema: z.ZodType<Prisma.DocumentTextUpdateManyArgs> = z.object({
  data: z.union([ DocumentTextUpdateManyMutationInputSchema,DocumentTextUncheckedUpdateManyInputSchema ]),
  where: DocumentTextWhereInputSchema.optional(),
}).strict() ;

export const DocumentTextDeleteManyArgsSchema: z.ZodType<Prisma.DocumentTextDeleteManyArgs> = z.object({
  where: DocumentTextWhereInputSchema.optional(),
}).strict() ;

export const MetaDataCreateArgsSchema: z.ZodType<Prisma.MetaDataCreateArgs> = z.object({
  select: MetaDataSelectSchema.optional(),
  include: MetaDataIncludeSchema.optional(),
  data: z.union([ MetaDataCreateInputSchema,MetaDataUncheckedCreateInputSchema ]),
}).strict() ;

export const MetaDataUpsertArgsSchema: z.ZodType<Prisma.MetaDataUpsertArgs> = z.object({
  select: MetaDataSelectSchema.optional(),
  include: MetaDataIncludeSchema.optional(),
  where: MetaDataWhereUniqueInputSchema,
  create: z.union([ MetaDataCreateInputSchema,MetaDataUncheckedCreateInputSchema ]),
  update: z.union([ MetaDataUpdateInputSchema,MetaDataUncheckedUpdateInputSchema ]),
}).strict() ;

export const MetaDataCreateManyArgsSchema: z.ZodType<Prisma.MetaDataCreateManyArgs> = z.object({
  data: z.union([ MetaDataCreateManyInputSchema,MetaDataCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const MetaDataCreateManyAndReturnArgsSchema: z.ZodType<Prisma.MetaDataCreateManyAndReturnArgs> = z.object({
  data: z.union([ MetaDataCreateManyInputSchema,MetaDataCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const MetaDataDeleteArgsSchema: z.ZodType<Prisma.MetaDataDeleteArgs> = z.object({
  select: MetaDataSelectSchema.optional(),
  include: MetaDataIncludeSchema.optional(),
  where: MetaDataWhereUniqueInputSchema,
}).strict() ;

export const MetaDataUpdateArgsSchema: z.ZodType<Prisma.MetaDataUpdateArgs> = z.object({
  select: MetaDataSelectSchema.optional(),
  include: MetaDataIncludeSchema.optional(),
  data: z.union([ MetaDataUpdateInputSchema,MetaDataUncheckedUpdateInputSchema ]),
  where: MetaDataWhereUniqueInputSchema,
}).strict() ;

export const MetaDataUpdateManyArgsSchema: z.ZodType<Prisma.MetaDataUpdateManyArgs> = z.object({
  data: z.union([ MetaDataUpdateManyMutationInputSchema,MetaDataUncheckedUpdateManyInputSchema ]),
  where: MetaDataWhereInputSchema.optional(),
}).strict() ;

export const MetaDataDeleteManyArgsSchema: z.ZodType<Prisma.MetaDataDeleteManyArgs> = z.object({
  where: MetaDataWhereInputSchema.optional(),
}).strict() ;

export const UserSettingCreateArgsSchema: z.ZodType<Prisma.UserSettingCreateArgs> = z.object({
  select: UserSettingSelectSchema.optional(),
  data: z.union([ UserSettingCreateInputSchema,UserSettingUncheckedCreateInputSchema ]),
}).strict() ;

export const UserSettingUpsertArgsSchema: z.ZodType<Prisma.UserSettingUpsertArgs> = z.object({
  select: UserSettingSelectSchema.optional(),
  where: UserSettingWhereUniqueInputSchema,
  create: z.union([ UserSettingCreateInputSchema,UserSettingUncheckedCreateInputSchema ]),
  update: z.union([ UserSettingUpdateInputSchema,UserSettingUncheckedUpdateInputSchema ]),
}).strict() ;

export const UserSettingCreateManyArgsSchema: z.ZodType<Prisma.UserSettingCreateManyArgs> = z.object({
  data: z.union([ UserSettingCreateManyInputSchema,UserSettingCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const UserSettingCreateManyAndReturnArgsSchema: z.ZodType<Prisma.UserSettingCreateManyAndReturnArgs> = z.object({
  data: z.union([ UserSettingCreateManyInputSchema,UserSettingCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const UserSettingDeleteArgsSchema: z.ZodType<Prisma.UserSettingDeleteArgs> = z.object({
  select: UserSettingSelectSchema.optional(),
  where: UserSettingWhereUniqueInputSchema,
}).strict() ;

export const UserSettingUpdateArgsSchema: z.ZodType<Prisma.UserSettingUpdateArgs> = z.object({
  select: UserSettingSelectSchema.optional(),
  data: z.union([ UserSettingUpdateInputSchema,UserSettingUncheckedUpdateInputSchema ]),
  where: UserSettingWhereUniqueInputSchema,
}).strict() ;

export const UserSettingUpdateManyArgsSchema: z.ZodType<Prisma.UserSettingUpdateManyArgs> = z.object({
  data: z.union([ UserSettingUpdateManyMutationInputSchema,UserSettingUncheckedUpdateManyInputSchema ]),
  where: UserSettingWhereInputSchema.optional(),
}).strict() ;

export const UserSettingDeleteManyArgsSchema: z.ZodType<Prisma.UserSettingDeleteManyArgs> = z.object({
  where: UserSettingWhereInputSchema.optional(),
}).strict() ;

export const GenDocSectionCreateArgsSchema: z.ZodType<Prisma.GenDocSectionCreateArgs> = z.object({
  select: GenDocSectionSelectSchema.optional(),
  include: GenDocSectionIncludeSchema.optional(),
  data: z.union([ GenDocSectionCreateInputSchema,GenDocSectionUncheckedCreateInputSchema ]),
}).strict() ;

export const GenDocSectionUpsertArgsSchema: z.ZodType<Prisma.GenDocSectionUpsertArgs> = z.object({
  select: GenDocSectionSelectSchema.optional(),
  include: GenDocSectionIncludeSchema.optional(),
  where: GenDocSectionWhereUniqueInputSchema,
  create: z.union([ GenDocSectionCreateInputSchema,GenDocSectionUncheckedCreateInputSchema ]),
  update: z.union([ GenDocSectionUpdateInputSchema,GenDocSectionUncheckedUpdateInputSchema ]),
}).strict() ;

export const GenDocSectionCreateManyArgsSchema: z.ZodType<Prisma.GenDocSectionCreateManyArgs> = z.object({
  data: z.union([ GenDocSectionCreateManyInputSchema,GenDocSectionCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const GenDocSectionCreateManyAndReturnArgsSchema: z.ZodType<Prisma.GenDocSectionCreateManyAndReturnArgs> = z.object({
  data: z.union([ GenDocSectionCreateManyInputSchema,GenDocSectionCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const GenDocSectionDeleteArgsSchema: z.ZodType<Prisma.GenDocSectionDeleteArgs> = z.object({
  select: GenDocSectionSelectSchema.optional(),
  include: GenDocSectionIncludeSchema.optional(),
  where: GenDocSectionWhereUniqueInputSchema,
}).strict() ;

export const GenDocSectionUpdateArgsSchema: z.ZodType<Prisma.GenDocSectionUpdateArgs> = z.object({
  select: GenDocSectionSelectSchema.optional(),
  include: GenDocSectionIncludeSchema.optional(),
  data: z.union([ GenDocSectionUpdateInputSchema,GenDocSectionUncheckedUpdateInputSchema ]),
  where: GenDocSectionWhereUniqueInputSchema,
}).strict() ;

export const GenDocSectionUpdateManyArgsSchema: z.ZodType<Prisma.GenDocSectionUpdateManyArgs> = z.object({
  data: z.union([ GenDocSectionUpdateManyMutationInputSchema,GenDocSectionUncheckedUpdateManyInputSchema ]),
  where: GenDocSectionWhereInputSchema.optional(),
}).strict() ;

export const GenDocSectionDeleteManyArgsSchema: z.ZodType<Prisma.GenDocSectionDeleteManyArgs> = z.object({
  where: GenDocSectionWhereInputSchema.optional(),
}).strict() ;

export const AICallCreateArgsSchema: z.ZodType<Prisma.AICallCreateArgs> = z.object({
  select: AICallSelectSchema.optional(),
  data: z.union([ AICallCreateInputSchema,AICallUncheckedCreateInputSchema ]),
}).strict() ;

export const AICallUpsertArgsSchema: z.ZodType<Prisma.AICallUpsertArgs> = z.object({
  select: AICallSelectSchema.optional(),
  where: AICallWhereUniqueInputSchema,
  create: z.union([ AICallCreateInputSchema,AICallUncheckedCreateInputSchema ]),
  update: z.union([ AICallUpdateInputSchema,AICallUncheckedUpdateInputSchema ]),
}).strict() ;

export const AICallCreateManyArgsSchema: z.ZodType<Prisma.AICallCreateManyArgs> = z.object({
  data: z.union([ AICallCreateManyInputSchema,AICallCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const AICallCreateManyAndReturnArgsSchema: z.ZodType<Prisma.AICallCreateManyAndReturnArgs> = z.object({
  data: z.union([ AICallCreateManyInputSchema,AICallCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const AICallDeleteArgsSchema: z.ZodType<Prisma.AICallDeleteArgs> = z.object({
  select: AICallSelectSchema.optional(),
  where: AICallWhereUniqueInputSchema,
}).strict() ;

export const AICallUpdateArgsSchema: z.ZodType<Prisma.AICallUpdateArgs> = z.object({
  select: AICallSelectSchema.optional(),
  data: z.union([ AICallUpdateInputSchema,AICallUncheckedUpdateInputSchema ]),
  where: AICallWhereUniqueInputSchema,
}).strict() ;

export const AICallUpdateManyArgsSchema: z.ZodType<Prisma.AICallUpdateManyArgs> = z.object({
  data: z.union([ AICallUpdateManyMutationInputSchema,AICallUncheckedUpdateManyInputSchema ]),
  where: AICallWhereInputSchema.optional(),
}).strict() ;

export const AICallDeleteManyArgsSchema: z.ZodType<Prisma.AICallDeleteManyArgs> = z.object({
  where: AICallWhereInputSchema.optional(),
}).strict() ;

export const AnswerCreateArgsSchema: z.ZodType<Prisma.AnswerCreateArgs> = z.object({
  select: AnswerSelectSchema.optional(),
  include: AnswerIncludeSchema.optional(),
  data: z.union([ AnswerCreateInputSchema,AnswerUncheckedCreateInputSchema ]),
}).strict() ;

export const AnswerUpsertArgsSchema: z.ZodType<Prisma.AnswerUpsertArgs> = z.object({
  select: AnswerSelectSchema.optional(),
  include: AnswerIncludeSchema.optional(),
  where: AnswerWhereUniqueInputSchema,
  create: z.union([ AnswerCreateInputSchema,AnswerUncheckedCreateInputSchema ]),
  update: z.union([ AnswerUpdateInputSchema,AnswerUncheckedUpdateInputSchema ]),
}).strict() ;

export const AnswerCreateManyArgsSchema: z.ZodType<Prisma.AnswerCreateManyArgs> = z.object({
  data: z.union([ AnswerCreateManyInputSchema,AnswerCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const AnswerCreateManyAndReturnArgsSchema: z.ZodType<Prisma.AnswerCreateManyAndReturnArgs> = z.object({
  data: z.union([ AnswerCreateManyInputSchema,AnswerCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const AnswerDeleteArgsSchema: z.ZodType<Prisma.AnswerDeleteArgs> = z.object({
  select: AnswerSelectSchema.optional(),
  include: AnswerIncludeSchema.optional(),
  where: AnswerWhereUniqueInputSchema,
}).strict() ;

export const AnswerUpdateArgsSchema: z.ZodType<Prisma.AnswerUpdateArgs> = z.object({
  select: AnswerSelectSchema.optional(),
  include: AnswerIncludeSchema.optional(),
  data: z.union([ AnswerUpdateInputSchema,AnswerUncheckedUpdateInputSchema ]),
  where: AnswerWhereUniqueInputSchema,
}).strict() ;

export const AnswerUpdateManyArgsSchema: z.ZodType<Prisma.AnswerUpdateManyArgs> = z.object({
  data: z.union([ AnswerUpdateManyMutationInputSchema,AnswerUncheckedUpdateManyInputSchema ]),
  where: AnswerWhereInputSchema.optional(),
}).strict() ;

export const AnswerDeleteManyArgsSchema: z.ZodType<Prisma.AnswerDeleteManyArgs> = z.object({
  where: AnswerWhereInputSchema.optional(),
}).strict() ;

export const ImageCreateArgsSchema: z.ZodType<Prisma.ImageCreateArgs> = z.object({
  select: ImageSelectSchema.optional(),
  include: ImageIncludeSchema.optional(),
  data: z.union([ ImageCreateInputSchema,ImageUncheckedCreateInputSchema ]),
}).strict() ;

export const ImageUpsertArgsSchema: z.ZodType<Prisma.ImageUpsertArgs> = z.object({
  select: ImageSelectSchema.optional(),
  include: ImageIncludeSchema.optional(),
  where: ImageWhereUniqueInputSchema,
  create: z.union([ ImageCreateInputSchema,ImageUncheckedCreateInputSchema ]),
  update: z.union([ ImageUpdateInputSchema,ImageUncheckedUpdateInputSchema ]),
}).strict() ;

export const ImageCreateManyArgsSchema: z.ZodType<Prisma.ImageCreateManyArgs> = z.object({
  data: z.union([ ImageCreateManyInputSchema,ImageCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const ImageCreateManyAndReturnArgsSchema: z.ZodType<Prisma.ImageCreateManyAndReturnArgs> = z.object({
  data: z.union([ ImageCreateManyInputSchema,ImageCreateManyInputSchema.array() ]),
  skipDuplicates: z.boolean().optional(),
}).strict() ;

export const ImageDeleteArgsSchema: z.ZodType<Prisma.ImageDeleteArgs> = z.object({
  select: ImageSelectSchema.optional(),
  include: ImageIncludeSchema.optional(),
  where: ImageWhereUniqueInputSchema,
}).strict() ;

export const ImageUpdateArgsSchema: z.ZodType<Prisma.ImageUpdateArgs> = z.object({
  select: ImageSelectSchema.optional(),
  include: ImageIncludeSchema.optional(),
  data: z.union([ ImageUpdateInputSchema,ImageUncheckedUpdateInputSchema ]),
  where: ImageWhereUniqueInputSchema,
}).strict() ;

export const ImageUpdateManyArgsSchema: z.ZodType<Prisma.ImageUpdateManyArgs> = z.object({
  data: z.union([ ImageUpdateManyMutationInputSchema,ImageUncheckedUpdateManyInputSchema ]),
  where: ImageWhereInputSchema.optional(),
}).strict() ;

export const ImageDeleteManyArgsSchema: z.ZodType<Prisma.ImageDeleteManyArgs> = z.object({
  where: ImageWhereInputSchema.optional(),
}).strict() ;