-- Reference idempotent T-SQL schema for EnglishFlashcardDB
-- Note: server/src/db/initDb.js runs equivalent DDL + seed automatically on startup or via `npm run db:init`.

IF DB_ID(N'EnglishFlashcardDB') IS NULL
BEGIN
    CREATE DATABASE [EnglishFlashcardDB];
END
GO

USE [EnglishFlashcardDB];
GO

IF OBJECT_ID(N'dbo.Users', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Users (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Username NVARCHAR(80) NOT NULL CONSTRAINT UQ_Users_Username UNIQUE,
        Email NVARCHAR(160) NOT NULL CONSTRAINT UQ_Users_Email UNIQUE,
        DisplayName NVARCHAR(120) NOT NULL,
        PasswordHash NVARCHAR(255) NOT NULL,
        DailyGoalMinutes INT NOT NULL CONSTRAINT DF_Users_DailyGoal DEFAULT 25,
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_Users_CreatedAt DEFAULT SYSUTCDATETIME()
    );
END
GO

IF OBJECT_ID(N'dbo.Decks', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Decks (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_Decks_Users FOREIGN KEY REFERENCES dbo.Users(Id) ON DELETE CASCADE,
        Title NVARCHAR(160) NOT NULL,
        Description NVARCHAR(500) NULL,
        Category NVARCHAR(80) NOT NULL CONSTRAINT DF_Decks_Category DEFAULT N'General',
        Level NVARCHAR(40) NOT NULL CONSTRAINT DF_Decks_Level DEFAULT N'B1',
        Source NVARCHAR(32) NOT NULL CONSTRAINT DF_Decks_Source DEFAULT N'user',
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_Decks_CreatedAt DEFAULT SYSUTCDATETIME(),
        UpdatedAt DATETIME2 NOT NULL CONSTRAINT DF_Decks_UpdatedAt DEFAULT SYSUTCDATETIME()
    );
END
GO

IF OBJECT_ID(N'dbo.Flashcards', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Flashcards (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        DeckId INT NOT NULL CONSTRAINT FK_Flashcards_Decks FOREIGN KEY REFERENCES dbo.Decks(Id) ON DELETE CASCADE,
        Term NVARCHAR(200) NOT NULL,
        Phonetic NVARCHAR(120) NULL,
        PartOfSpeech NVARCHAR(60) NULL,
        MeaningVi NVARCHAR(300) NOT NULL,
        Collocation NVARCHAR(250) NULL,
        ExampleEn NVARCHAR(600) NULL,
        ExampleVi NVARCHAR(600) NULL,
        MemoryTip NVARCHAR(500) NULL,
        AudioUrl NVARCHAR(500) NULL,
        Repetitions INT NOT NULL CONSTRAINT DF_Flashcards_Reps DEFAULT 0,
        IntervalDays INT NOT NULL CONSTRAINT DF_Flashcards_Interval DEFAULT 0,
        EaseFactor FLOAT NOT NULL CONSTRAINT DF_Flashcards_Ease DEFAULT 2.5,
        LapseCount INT NOT NULL CONSTRAINT DF_Flashcards_Lapses DEFAULT 0,
        NextReviewAt DATETIME2 NOT NULL CONSTRAINT DF_Flashcards_NextReview DEFAULT SYSUTCDATETIME(),
        LastReviewedAt DATETIME2 NULL,
        Source NVARCHAR(32) NOT NULL CONSTRAINT DF_Flashcards_Source DEFAULT N'user',
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_Flashcards_CreatedAt DEFAULT SYSUTCDATETIME(),
        UpdatedAt DATETIME2 NOT NULL CONSTRAINT DF_Flashcards_UpdatedAt DEFAULT SYSUTCDATETIME()
    );
END
GO

IF OBJECT_ID(N'dbo.ReviewLogs', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.ReviewLogs (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_ReviewLogs_Users FOREIGN KEY REFERENCES dbo.Users(Id),
        FlashcardId INT NOT NULL CONSTRAINT FK_ReviewLogs_Flashcards FOREIGN KEY REFERENCES dbo.Flashcards(Id) ON DELETE CASCADE,
        Mode NVARCHAR(32) NOT NULL,
        Rating INT NOT NULL,
        IsCorrect BIT NOT NULL,
        ReviewedAt DATETIME2 NOT NULL CONSTRAINT DF_ReviewLogs_ReviewedAt DEFAULT SYSUTCDATETIME()
    );
END
GO

IF OBJECT_ID(N'dbo.StudyMethods', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.StudyMethods (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_StudyMethods_Users FOREIGN KEY REFERENCES dbo.Users(Id) ON DELETE CASCADE,
        Slug NVARCHAR(120) NOT NULL,
        Title NVARCHAR(200) NOT NULL,
        Category NVARCHAR(60) NOT NULL CONSTRAINT DF_StudyMethods_Category DEFAULT N'focus',
        Summary NVARCHAR(400) NULL,
        ContentMarkdown NVARCHAR(MAX) NOT NULL,
        DailyMinutes INT NOT NULL CONSTRAINT DF_StudyMethods_DailyMin DEFAULT 25,
        IsActive BIT NOT NULL CONSTRAINT DF_StudyMethods_IsActive DEFAULT 1,
        SortOrder INT NOT NULL CONSTRAINT DF_StudyMethods_SortOrder DEFAULT 0,
        UpdatedBy NVARCHAR(40) NOT NULL CONSTRAINT DF_StudyMethods_UpdatedBy DEFAULT N'user',
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_StudyMethods_CreatedAt DEFAULT SYSUTCDATETIME(),
        UpdatedAt DATETIME2 NOT NULL CONSTRAINT DF_StudyMethods_UpdatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_StudyMethods_User_Slug UNIQUE (UserId, Slug)
    );
END
GO

IF OBJECT_ID(N'dbo.GrammarTopics', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.GrammarTopics (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Slug NVARCHAR(120) NOT NULL CONSTRAINT UQ_GrammarTopics_Slug UNIQUE,
        TitleEn NVARCHAR(160) NOT NULL,
        TitleVi NVARCHAR(160) NOT NULL,
        TenseGroup NVARCHAR(32) NOT NULL,
        PriorityTier INT NOT NULL CONSTRAINT DF_GrammarTopics_Tier DEFAULT 1,
        Level NVARCHAR(40) NOT NULL CONSTRAINT DF_GrammarTopics_Level DEFAULT N'A2-B1',
        Summary NVARCHAR(500) NOT NULL,
        TimelineVisual NVARCHAR(60) NOT NULL,
        FormulaPositive NVARCHAR(300) NOT NULL,
        FormulaNegative NVARCHAR(300) NOT NULL,
        FormulaQuestion NVARCHAR(300) NOT NULL,
        UsageMarkdown NVARCHAR(MAX) NOT NULL,
        SignalWords NVARCHAR(400) NULL,
        ExamplesJson NVARCHAR(MAX) NOT NULL,
        CommonMistakesMarkdown NVARCHAR(MAX) NULL,
        ReviewMethodTip NVARCHAR(500) NULL,
        SortOrder INT NOT NULL CONSTRAINT DF_GrammarTopics_SortOrder DEFAULT 0,
        UpdatedBy NVARCHAR(40) NOT NULL CONSTRAINT DF_GrammarTopics_UpdatedBy DEFAULT N'mcp_teacher',
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_GrammarTopics_CreatedAt DEFAULT SYSUTCDATETIME(),
        UpdatedAt DATETIME2 NOT NULL CONSTRAINT DF_GrammarTopics_UpdatedAt DEFAULT SYSUTCDATETIME()
    );
END
GO

IF OBJECT_ID(N'dbo.GrammarExercises', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.GrammarExercises (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        TopicId INT NOT NULL CONSTRAINT FK_GrammarExercises_Topic FOREIGN KEY REFERENCES dbo.GrammarTopics(Id) ON DELETE CASCADE,
        Prompt NVARCHAR(500) NOT NULL,
        ContextVi NVARCHAR(300) NULL,
        QuestionType NVARCHAR(32) NOT NULL CONSTRAINT DF_GrammarExercises_Type DEFAULT N'choice',
        OptionsJson NVARCHAR(MAX) NOT NULL,
        CorrectAnswer NVARCHAR(250) NOT NULL,
        ExplanationVi NVARCHAR(600) NOT NULL,
        Difficulty NVARCHAR(32) NOT NULL CONSTRAINT DF_GrammarExercises_Difficulty DEFAULT N'core',
        Source NVARCHAR(40) NOT NULL CONSTRAINT DF_GrammarExercises_Source DEFAULT N'mcp_teacher',
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_GrammarExercises_CreatedAt DEFAULT SYSUTCDATETIME()
    );
END
GO

IF OBJECT_ID(N'dbo.GrammarUserProgress', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.GrammarUserProgress (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_GrammarProgress_User FOREIGN KEY REFERENCES dbo.Users(Id) ON DELETE CASCADE,
        TopicId INT NOT NULL CONSTRAINT FK_GrammarProgress_Topic FOREIGN KEY REFERENCES dbo.GrammarTopics(Id) ON DELETE CASCADE,
        MasteryLevel INT NOT NULL CONSTRAINT DF_GrammarProgress_Mastery DEFAULT 0,
        Attempts INT NOT NULL CONSTRAINT DF_GrammarProgress_Attempts DEFAULT 0,
        CorrectCount INT NOT NULL CONSTRAINT DF_GrammarProgress_Correct DEFAULT 0,
        Streak INT NOT NULL CONSTRAINT DF_GrammarProgress_Streak DEFAULT 0,
        IntervalDays INT NOT NULL CONSTRAINT DF_GrammarProgress_Interval DEFAULT 0,
        NextReviewAt DATETIME2 NOT NULL CONSTRAINT DF_GrammarProgress_NextReview DEFAULT SYSUTCDATETIME(),
        LastPracticedAt DATETIME2 NULL,
        CONSTRAINT UQ_GrammarProgress_User_Topic UNIQUE (UserId, TopicId)
    );
END
GO

IF OBJECT_ID(N'dbo.SpeakingLogs', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.SpeakingLogs (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_SpeakingLogs_Users FOREIGN KEY REFERENCES dbo.Users(Id),
        FlashcardId INT NULL CONSTRAINT FK_SpeakingLogs_Flashcards FOREIGN KEY REFERENCES dbo.Flashcards(Id) ON DELETE CASCADE,
        TargetType NVARCHAR(20) NOT NULL CONSTRAINT DF_SpeakingLogs_Type DEFAULT N'term',
        TargetText NVARCHAR(500) NOT NULL,
        SpokenText NVARCHAR(500) NULL,
        Score INT NOT NULL,
        WeakWordsJson NVARCHAR(MAX) NULL,
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_SpeakingLogs_CreatedAt DEFAULT SYSUTCDATETIME()
    );
END
GO

IF OBJECT_ID(N'dbo.Courses', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Courses (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Slug NVARCHAR(140) NOT NULL CONSTRAINT UQ_Courses_Slug UNIQUE,
        Title NVARCHAR(250) NOT NULL,
        Instructor NVARCHAR(160) NULL,
        Category NVARCHAR(80) NOT NULL CONSTRAINT DF_Courses_Category DEFAULT N'English',
        Level NVARCHAR(60) NOT NULL CONSTRAINT DF_Courses_Level DEFAULT N'All Levels',
        Description NVARCHAR(600) NULL,
        DriveFolderId NVARCHAR(120) NOT NULL,
        DriveAccount NVARCHAR(160) NULL,
        SortOrder INT NOT NULL CONSTRAINT DF_Courses_SortOrder DEFAULT 0,
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_Courses_CreatedAt DEFAULT SYSUTCDATETIME(),
        UpdatedAt DATETIME2 NOT NULL CONSTRAINT DF_Courses_UpdatedAt DEFAULT SYSUTCDATETIME()
    );
END
GO

IF OBJECT_ID(N'dbo.CourseModules', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.CourseModules (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        CourseId INT NOT NULL CONSTRAINT FK_CourseModules_Course FOREIGN KEY REFERENCES dbo.Courses(Id) ON DELETE CASCADE,
        DriveFolderId NVARCHAR(120) NOT NULL,
        SectionLabel NVARCHAR(250) NULL,
        Title NVARCHAR(250) NOT NULL,
        SortOrder INT NOT NULL CONSTRAINT DF_CourseModules_SortOrder DEFAULT 0,
        CONSTRAINT UQ_CourseModules_Course_Drive UNIQUE (CourseId, DriveFolderId)
    );
END
GO

IF OBJECT_ID(N'dbo.CourseLessons', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.CourseLessons (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        ModuleId INT NOT NULL CONSTRAINT FK_CourseLessons_Module FOREIGN KEY REFERENCES dbo.CourseModules(Id) ON DELETE CASCADE,
        CourseId INT NOT NULL CONSTRAINT FK_CourseLessons_Course FOREIGN KEY REFERENCES dbo.Courses(Id),
        DriveFileId NVARCHAR(120) NOT NULL,
        Title NVARCHAR(300) NOT NULL,
        OriginalName NVARCHAR(300) NOT NULL,
        MimeType NVARCHAR(150) NOT NULL,
        ResourceType NVARCHAR(32) NOT NULL CONSTRAINT DF_CourseLessons_ResourceType DEFAULT N'video',
        FileSizeBytes BIGINT NOT NULL CONSTRAINT DF_CourseLessons_Size DEFAULT 0,
        SortOrder INT NOT NULL CONSTRAINT DF_CourseLessons_SortOrder DEFAULT 0,
        CONSTRAINT UQ_CourseLessons_Course_DriveFile UNIQUE (CourseId, DriveFileId)
    );
END
GO

IF OBJECT_ID(N'dbo.CourseLessonProgress', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.CourseLessonProgress (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        UserId INT NOT NULL CONSTRAINT FK_CourseProgress_User FOREIGN KEY REFERENCES dbo.Users(Id) ON DELETE CASCADE,
        LessonId INT NOT NULL CONSTRAINT FK_CourseProgress_Lesson FOREIGN KEY REFERENCES dbo.CourseLessons(Id) ON DELETE CASCADE,
        IsCompleted BIT NOT NULL CONSTRAINT DF_CourseProgress_Completed DEFAULT 0,
        IsBookmarked BIT NOT NULL CONSTRAINT DF_CourseProgress_Bookmark DEFAULT 0,
        NotesMarkdown NVARCHAR(MAX) NULL,
        PracticeChecklistJson NVARCHAR(MAX) NULL,
        CompletedAt DATETIME2 NULL,
        UpdatedAt DATETIME2 NOT NULL CONSTRAINT DF_CourseProgress_UpdatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_CourseProgress_User_Lesson UNIQUE (UserId, LessonId)
    );
END
GO
