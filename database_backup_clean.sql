--
-- PostgreSQL database dump
--

\restrict wJsA8cPd9MeOYIfGHixy8nuuMz0zHeXIGvmwCRqChL80R2Nr7WvaKj7mcIdqvpV

-- Dumped from database version 18.0
-- Dumped by pg_dump version 18.0

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: sa
--

-- *not* creating schema, since initdb creates it


ALTER SCHEMA public OWNER TO sa;

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: sa
--

COMMENT ON SCHEMA public IS '';


--
-- Name: ApplicationStatus; Type: TYPE; Schema: public; Owner: sa
--

CREATE TYPE public."ApplicationStatus" AS ENUM (
    'PENDING',
    'IN_REVIEW',
    'REJECTED',
    'ACCEPTED'
);


ALTER TYPE public."ApplicationStatus" OWNER TO sa;

--
-- Name: BlogAuthorType; Type: TYPE; Schema: public; Owner: sa
--

CREATE TYPE public."BlogAuthorType" AS ENUM (
    'PROFESSOR',
    'BUSINESS'
);


ALTER TYPE public."BlogAuthorType" OWNER TO sa;

--
-- Name: DiscussionStatus; Type: TYPE; Schema: public; Owner: sa
--

CREATE TYPE public."DiscussionStatus" AS ENUM (
    'ANSWERED',
    'UNANSWERED'
);


ALTER TYPE public."DiscussionStatus" OWNER TO sa;

--
-- Name: NotificationType; Type: TYPE; Schema: public; Owner: sa
--

CREATE TYPE public."NotificationType" AS ENUM (
    'COMMENT',
    'LIKE',
    'DISLIKE',
    'WEBINAR_STATUS',
    'DISCUSSION_ANSWER',
    'DISCUSSION_VOTE',
    'PROJECT_APPLICATION',
    'PATENT_APPLICATION',
    'PROFESSOR_TAG',
    'DISCUSSION_TAG',
    'PROFESSOR_APPROVAL'
);


ALTER TYPE public."NotificationType" OWNER TO sa;

--
-- Name: ProjectType; Type: TYPE; Schema: public; Owner: sa
--

CREATE TYPE public."ProjectType" AS ENUM (
    'BUSINESS_PROJECT',
    'PROFESSOR_PROJECT',
    'STUDENT_PROPOSAL'
);


ALTER TYPE public."ProjectType" OWNER TO sa;

--
-- Name: ProposalCategory; Type: TYPE; Schema: public; Owner: sa
--

CREATE TYPE public."ProposalCategory" AS ENUM (
    'PROJECT',
    'INTERNSHIP',
    'PHD_POSITION',
    'PROFESSOR_COLLABORATION',
    'STUDENT_OPPORTUNITY',
    'INDUSTRY_COLLABORATION',
    'TECHNOLOGY_SOLUTION',
    'RND_PROJECT'
);


ALTER TYPE public."ProposalCategory" OWNER TO sa;

--
-- Name: Status; Type: TYPE; Schema: public; Owner: sa
--

CREATE TYPE public."Status" AS ENUM (
    'OPEN',
    'ONGOING',
    'CLOSED'
);


ALTER TYPE public."Status" OWNER TO sa;

--
-- Name: UserRole; Type: TYPE; Schema: public; Owner: sa
--

CREATE TYPE public."UserRole" AS ENUM (
    'student',
    'professor',
    'business'
);


ALTER TYPE public."UserRole" OWNER TO sa;

--
-- Name: UserType; Type: TYPE; Schema: public; Owner: sa
--

CREATE TYPE public."UserType" AS ENUM (
    'PROFESSOR',
    'STUDENT',
    'BUSINESS'
);


ALTER TYPE public."UserType" OWNER TO sa;

--
-- Name: VoteType; Type: TYPE; Schema: public; Owner: sa
--

CREATE TYPE public."VoteType" AS ENUM (
    'UPVOTE',
    'DOWNVOTE'
);


ALTER TYPE public."VoteType" OWNER TO sa;

--
-- Name: WebinarStatus; Type: TYPE; Schema: public; Owner: sa
--

CREATE TYPE public."WebinarStatus" AS ENUM (
    'PENDING',
    'APPROVED',
    'REJECTED',
    'COMPLETED',
    'CANCELLED'
);


ALTER TYPE public."WebinarStatus" OWNER TO sa;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: Achievement; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."Achievement" (
    id text NOT NULL,
    year text NOT NULL,
    description text NOT NULL,
    "studentId" text,
    "professorId" text
);


ALTER TABLE public."Achievement" OWNER TO sa;

--
-- Name: Answer; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."Answer" (
    id text NOT NULL,
    content text NOT NULL,
    "discussionId" text NOT NULL,
    "professorId" text,
    upvotes integer DEFAULT 0 NOT NULL,
    downvotes integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "businessId" text
);


ALTER TABLE public."Answer" OWNER TO sa;

--
-- Name: Blog; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."Blog" (
    id text NOT NULL,
    title text NOT NULL,
    content text NOT NULL,
    likes integer DEFAULT 0 NOT NULL,
    dislikes integer DEFAULT 0 NOT NULL,
    "professorId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "superAdminId" text,
    "authorType" public."BlogAuthorType",
    "businessId" text,
    "blogImage" text
);


ALTER TABLE public."Blog" OWNER TO sa;

--
-- Name: BlogLike; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."BlogLike" (
    id text NOT NULL,
    "blogId" text NOT NULL,
    "userId" text NOT NULL,
    "isLike" boolean NOT NULL
);


ALTER TABLE public."BlogLike" OWNER TO sa;

--
-- Name: Business; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."Business" (
    id text NOT NULL,
    email text NOT NULL,
    "companyName" text NOT NULL,
    description text,
    website text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    password text NOT NULL,
    industry text,
    location text,
    "phoneNumber" text,
    "superAdminId" text,
    "profileImageUrl" text
);


ALTER TABLE public."Business" OWNER TO sa;

--
-- Name: BusinessApplication; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."BusinessApplication" (
    id text NOT NULL,
    "projectId" text NOT NULL,
    "businessId" text NOT NULL,
    name text NOT NULL,
    email text,
    "phoneNumber" text,
    description text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    status public."ApplicationStatus" DEFAULT 'PENDING'::public."ApplicationStatus" NOT NULL,
    resume text
);


ALTER TABLE public."BusinessApplication" OWNER TO sa;

--
-- Name: ChatRoom; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."ChatRoom" (
    id text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "userOneId" text NOT NULL,
    "userOneType" public."UserRole" NOT NULL,
    "userTwoId" text NOT NULL,
    "userTwoType" public."UserRole" NOT NULL
);


ALTER TABLE public."ChatRoom" OWNER TO sa;

--
-- Name: Comment; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."Comment" (
    id text NOT NULL,
    content text NOT NULL,
    "blogId" text NOT NULL,
    "userType" public."UserType" NOT NULL,
    "studentId" text,
    "professorId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "businessId" text
);


ALTER TABLE public."Comment" OWNER TO sa;

--
-- Name: Contact; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."Contact" (
    id text NOT NULL,
    email text NOT NULL,
    "fullName" text NOT NULL,
    subject text NOT NULL,
    "phoneNumber" text,
    message text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Contact" OWNER TO sa;

--
-- Name: Discussion; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."Discussion" (
    id text NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    category text NOT NULL,
    subcategory text NOT NULL,
    status public."DiscussionStatus" DEFAULT 'UNANSWERED'::public."DiscussionStatus" NOT NULL,
    "studentId" text NOT NULL,
    upvotes integer DEFAULT 0 NOT NULL,
    downvotes integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "superAdminId" text,
    "answerCount" integer DEFAULT 0 NOT NULL
);


ALTER TABLE public."Discussion" OWNER TO sa;

--
-- Name: Duration; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."Duration" (
    id text NOT NULL,
    "startDate" timestamp(3) without time zone NOT NULL,
    "endDate" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Duration" OWNER TO sa;

--
-- Name: Education; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."Education" (
    id text NOT NULL,
    degree text NOT NULL,
    institution text NOT NULL,
    "passingYear" text NOT NULL,
    "studentId" text NOT NULL
);


ALTER TABLE public."Education" OWNER TO sa;

--
-- Name: EmailVerification; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."EmailVerification" (
    id text NOT NULL,
    email text NOT NULL,
    code text NOT NULL,
    "expiresAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."EmailVerification" OWNER TO sa;

--
-- Name: Message; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."Message" (
    id text NOT NULL,
    content text NOT NULL,
    "mediaUrls" text[],
    "mediaType" text,
    "senderId" text NOT NULL,
    "senderType" public."UserRole" NOT NULL,
    "chatRoomId" text NOT NULL,
    "isRead" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Message" OWNER TO sa;

--
-- Name: Notification; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."Notification" (
    id text NOT NULL,
    type public."NotificationType" NOT NULL,
    content text NOT NULL,
    "isRead" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "studentId" text,
    "professorId" text,
    "businessId" text,
    "blogId" text,
    "webinarId" text,
    "discussionId" text,
    "projectId" text,
    "patentId" text,
    "professorTagId" text,
    "redirectionLink" text
);


ALTER TABLE public."Notification" OWNER TO sa;

--
-- Name: Patent; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."Patent" (
    id text NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    "professorId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "imageUrl" text[]
);


ALTER TABLE public."Patent" OWNER TO sa;

--
-- Name: Position; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."Position" (
    id text NOT NULL,
    title text NOT NULL,
    "startYear" text NOT NULL,
    "endYear" text,
    current boolean DEFAULT false NOT NULL,
    "professorId" text NOT NULL,
    institution text NOT NULL
);


ALTER TABLE public."Position" OWNER TO sa;

--
-- Name: Professor; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."Professor" (
    id text NOT NULL,
    email text NOT NULL,
    title text,
    university text,
    "photoUrl" text,
    website text NOT NULL,
    degree text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    password text NOT NULL,
    department text,
    "fullName" text NOT NULL,
    location text,
    "phoneNumber" text,
    "position" text,
    "superAdminId" text,
    "isApproved" boolean DEFAULT false NOT NULL,
    bio text,
    "googleScholar" text,
    "idCard" text
);


ALTER TABLE public."Professor" OWNER TO sa;

--
-- Name: ProfessorApplication; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."ProfessorApplication" (
    id text NOT NULL,
    "projectId" text NOT NULL,
    "professorId" text NOT NULL,
    name text NOT NULL,
    email text,
    "phoneNumber" text,
    description text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    status public."ApplicationStatus" DEFAULT 'PENDING'::public."ApplicationStatus" NOT NULL,
    resume text
);


ALTER TABLE public."ProfessorApplication" OWNER TO sa;

--
-- Name: ProfessorTag; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."ProfessorTag" (
    id text NOT NULL,
    category text NOT NULL,
    subcategory text NOT NULL,
    "professorId" text NOT NULL
);


ALTER TABLE public."ProfessorTag" OWNER TO sa;

--
-- Name: Project; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."Project" (
    id text NOT NULL,
    topic text,
    content text,
    timeline timestamp(3) without time zone,
    tags text[],
    status public."Status" NOT NULL,
    "professorId" text,
    "businessId" text,
    "superAdminId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "studentId" text,
    type public."ProjectType" NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    desirable text,
    eligibility text,
    "fundDetails" text,
    "isFunded" boolean,
    requirements text,
    "techDescription" text,
    category public."ProposalCategory" DEFAULT 'PROJECT'::public."ProposalCategory" NOT NULL,
    "selectedApplicationId" text,
    deadline timestamp(3) without time zone,
    duration text,
    "proposalFor" text
);


ALTER TABLE public."Project" OWNER TO sa;

--
-- Name: Publisher; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."Publisher" (
    id integer NOT NULL,
    email text NOT NULL,
    name text
);


ALTER TABLE public."Publisher" OWNER TO sa;

--
-- Name: Publisher_id_seq; Type: SEQUENCE; Schema: public; Owner: sa
--

CREATE SEQUENCE public."Publisher_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Publisher_id_seq" OWNER TO sa;

--
-- Name: Publisher_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: sa
--

ALTER SEQUENCE public."Publisher_id_seq" OWNED BY public."Publisher".id;


--
-- Name: ResearchHighlight; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."ResearchHighlight" (
    id text NOT NULL,
    title text NOT NULL,
    status text NOT NULL,
    "studentId" text NOT NULL
);


ALTER TABLE public."ResearchHighlight" OWNER TO sa;

--
-- Name: ResearchInterest; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."ResearchInterest" (
    id text NOT NULL,
    title text NOT NULL,
    description text,
    "professorId" text NOT NULL,
    "imageUrl" text[]
);


ALTER TABLE public."ResearchInterest" OWNER TO sa;

--
-- Name: Student; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."Student" (
    id text NOT NULL,
    email text NOT NULL,
    "imageUrl" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    password text NOT NULL,
    course text,
    experience text,
    "fullName" text NOT NULL,
    location text,
    "phoneNumber" text,
    university text,
    "superAdminId" text,
    "idCard" text,
    skills text[]
);


ALTER TABLE public."Student" OWNER TO sa;

--
-- Name: StudentApplication; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."StudentApplication" (
    id text NOT NULL,
    "projectId" text NOT NULL,
    "studentId" text NOT NULL,
    name text NOT NULL,
    email text,
    "phoneNumber" text,
    description text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    status public."ApplicationStatus" DEFAULT 'PENDING'::public."ApplicationStatus" NOT NULL,
    resume text
);


ALTER TABLE public."StudentApplication" OWNER TO sa;

--
-- Name: SuperAdmin; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."SuperAdmin" (
    id text NOT NULL,
    email text NOT NULL,
    password text NOT NULL,
    name text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."SuperAdmin" OWNER TO sa;

--
-- Name: UserAccess; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."UserAccess" (
    id text NOT NULL,
    "emailId" text NOT NULL,
    "fullName" text NOT NULL,
    "ipAddress" text NOT NULL,
    "accessTime" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."UserAccess" OWNER TO sa;

--
-- Name: UserBlock; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."UserBlock" (
    id text NOT NULL,
    "blockerUserId" text NOT NULL,
    "blockedUserId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."UserBlock" OWNER TO sa;

--
-- Name: Vote; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."Vote" (
    id text NOT NULL,
    "discussionId" text NOT NULL,
    "userId" text NOT NULL,
    "userType" public."UserType" NOT NULL,
    "voteType" public."VoteType" NOT NULL
);


ALTER TABLE public."Vote" OWNER TO sa;

--
-- Name: Webinar; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public."Webinar" (
    id text NOT NULL,
    title text NOT NULL,
    topic text NOT NULL,
    place text NOT NULL,
    date timestamp(3) without time zone NOT NULL,
    status public."WebinarStatus" DEFAULT 'PENDING'::public."WebinarStatus" NOT NULL,
    "professorId" text NOT NULL,
    "maxAttendees" integer,
    duration integer,
    "isOnline" boolean DEFAULT true NOT NULL,
    "meetingLink" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "superAdminId" text,
    "webinarImage" text,
    "webinarDocument" text,
    address text
);


ALTER TABLE public."Webinar" OWNER TO sa;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public._prisma_migrations OWNER TO sa;

--
-- Name: faqs; Type: TABLE; Schema: public; Owner: sa
--

CREATE TABLE public.faqs (
    id text NOT NULL,
    question text NOT NULL,
    answer text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.faqs OWNER TO sa;

--
-- Name: Publisher id; Type: DEFAULT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Publisher" ALTER COLUMN id SET DEFAULT nextval('public."Publisher_id_seq"'::regclass);


--
-- Data for Name: Achievement; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."Achievement" (id, year, description, "studentId", "professorId") FROM stdin;
cm8jobc5z004386v8zi8pbiwa			cm8hq3hta000j86v8pfx6miy3	\N
cm7d4msgl0034ci0u5j62dgi0	2023	2nd place in Idea-genesis organised by E-CELL IIT Ropar	cm7buwrcr001rci0u6t0vdses	\N
cmae7i5o5002ps0e77r6wgq9f	2024	Data Science Using Python Scored 84%	cmadyb5tq001xs0e7yluijk27	\N
cmae7i5o5002qs0e71i17bbj7	2024	Business Statistics Scored 88% Top 5%	cmadyb5tq001xs0e7yluijk27	\N
cmaf0vx5t003es0e7pq6z67pv		I am interested in teaching Probability and Statistics, Data Science courses, climate change analysis. 	\N	cm7bnt2gb000cci0ufm0bc3ji
cm8wdnheu001bqkvpouxttt0w	2025	My research paper " Analysis of machine learning to predict stroke" has been accepted at the conference AICCoNs	cm8wde7500018qkvphzfy1u1c	\N
cmaf0vx5t003fs0e7fxgch250		Data Visualization	\N	cm7bnt2gb000cci0ufm0bc3ji
cmaf0vx5t003gs0e7cwvpjtoy			\N	cm7bnt2gb000cci0ufm0bc3ji
cm8y633gs002sqkvphsgvck72	2021	Recipient of Prestigious ICCR Scholarship AY 2021-2022 holder provided by  the Govt. of the India 	cm8y560rg002cqkvpcl096t4j	\N
cm92ev167004cqkvp7wycpwwe	2024	Best paper award	cm7h7gyrt002pso890fkrwepp	\N
cm94gr6w4008zqkvp88u2es9p	2025	Achieved Master Level(2nd highest) for Q1 2025 among 5.5k research Consultant at WorldQuant.	cm91modb9003mqkvpqdw730kg	\N
cm94gr6w40090qkvp1gw0jji0	2024	Secured Global rank 6th in AlphaVerse Premier League 2024 out of 2.5k participants from 10 different countries conducted by AlphaGrep (Quant Trading Firm).	cm91modb9003mqkvpqdw730kg	\N
cm94gr6w40091qkvpcchekdv9	2024	Stood 1st at University level of International Quant Championship 2024 out of 300+ participants from college conducted by WorldQuant, India.	cm91modb9003mqkvpqdw730kg	\N
cm94gr6w40092qkvpwqcsw7gx	2023	Achieved Rank 14th in NIT-Trichy Alphathon 2023 Quant contest conducted by WorldQuant, India.	cm91modb9003mqkvpqdw730kg	\N
cm96wwn4k009oqkvp8aiubb14	2021	DST-Inspire Scholarship	cm96vlh29009kqkvppassn8ds	\N
cm99vramq00cdqkvp2t1026h2		Bayesian Computing	\N	cm99u7rb800c4qkvpqgrj7f1y
cm99vramq00ceqkvpdpymnegd		Time Series Analysis	\N	cm99u7rb800c4qkvpqgrj7f1y
cm99vramq00cfqkvpln059ps5		Probability and Statistics	\N	cm99u7rb800c4qkvpqgrj7f1y
cm99vramq00cgqkvpy6txb3ay		Spatial and Temporal Statistics	\N	cm99u7rb800c4qkvpqgrj7f1y
cm99vramq00chqkvpym4vb5gd		Data Science	\N	cm99u7rb800c4qkvpqgrj7f1y
cm9aw6vvj0009d5abd9s07i6s	2023	Qualified IIT-JAM	cm9avj0p00005d5abcji2laff	\N
cm9aw6vvj000ad5abjshorvog	2024	Qualified IIT-JAM	cm9avj0p00005d5abcji2laff	\N
cm9aw6vvj000bd5abybeulbah	2024	Qualified NIMCET	cm9avj0p00005d5abcji2laff	\N
cm9cdljjl002zd5ab7d21tyyp	IIT JAM - 2019 (Mathematics)	Qualified 	cm8ilujfa001586v8yi68ke17	\N
cm9cdljjl0030d5ab27infqix	PU CET -2019(Mathematics)	AIR - 21	cm8ilujfa001586v8yi68ke17	\N
cm9cdljjl0031d5ab8cc51qz2	GATE (DA)-2025	Qualified 	cm8ilujfa001586v8yi68ke17	\N
cm9du7mbd0081d5abmh9rutnh	2024	Winner of THAR Go-kart Championship Design round, Business round, Endurance Finalist	cm9cyvogi0077d5ab6yr4e106	\N
cm9f92dyd008td5abvna2ez2j	2024-2025	Council Chairperson, Student Activity Center	cm9dsgjaa007rd5ab7xsw66ch	\N
cm9f92dyd008ud5absamt3z24	2024	Marketing and Media Head, THAR'24	cm9dsgjaa007rd5ab7xsw66ch	\N
cm9f92dyd008vd5abo0azizst	2024	Organiser, ANUKRITI'24	cm9dsgjaa007rd5ab7xsw66ch	\N
cm9f92dyd008wd5ab7vugbe5w	2023	Organiser, ANUKRITI'23	cm9dsgjaa007rd5ab7xsw66ch	\N
cm9f92dyd008xd5abo35cvaou	2024	Coordinator, Induction Programme	cm9dsgjaa007rd5ab7xsw66ch	\N
cm9fbzxrg009gd5abkv1vougm	2023 & 2024	Intercollge Debate Competition Winner (topic:Freedom of speech should have reasonable limits.)	cm9ejbjqx008kd5abyfe6ey4h	\N
cm9fbzxrg009hd5abpzswpod0	2024	InterDepartment Badminton Championship (1st Position)	cm9ejbjqx008kd5abyfe6ey4h	\N
cm9idd1n800axd5abtsshhpa0	2024	Best Athlete award - Recognized as the best Athlete in the first year of college for outstanding performance in multiple sports.	cm9i0nho4009rd5ab8w9n89fk	\N
cm9idd1n800ayd5abgkd7lj50	2025	All India Inter NIT powersports compitition - Represented VNIT nagpur at the national level compitition 	cm9i0nho4009rd5ab8w9n89fk	\N
cm9mi7zyb00eyd5abjzx78l91	2022	Organized Science day projects and Taken part in Teaching school kids who participated in Science day.	cm9l6dk1u00ckd5aby5ydgsy0	\N
cm9mi7zyb00ezd5abj7qb5726	2023	Helped in the Presentation of Josephus problem	cm9l6dk1u00ckd5aby5ydgsy0	\N
cm9mi7zyb00f0d5absezcixgr	2023	Completed course on OVERVIEW OF SPACE SCIENCE offered by ISRO AND IIRS, Dehradun	cm9l6dk1u00ckd5aby5ydgsy0	\N
\.


--
-- Data for Name: Answer; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."Answer" (id, content, "discussionId", "professorId", upvotes, downvotes, "createdAt", "updatedAt", "businessId") FROM stdin;
\.


--
-- Data for Name: Blog; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."Blog" (id, title, content, likes, dislikes, "professorId", "createdAt", "updatedAt", "superAdminId", "authorType", "businessId", "blogImage") FROM stdin;
cm7g661nx000jso899lkj01he	Climate change in Himalayas 	Climate change is having a profound impact on the Himalayas, with the region experiencing warming at a rate faster than the global average. This has led to the rapid retreat of glaciers, which not only threatens the freshwater supply for millions of people but also increases the risk of glacial lake outburst floods. Additionally, shifting monsoon patterns are causing unpredictable rainfall, leading to floods, landslides, and droughts, further destabilizing the region. The changing climate is also endangering unique biodiversity, with species struggling to adapt to the rising temperatures. Local communities, particularly those reliant on agriculture and natural resources, face disrupted livelihoods due to altered weather patterns, water scarcity, and natural disasters. 	2	0	cm7bnt2gb000cci0ufm0bc3ji	2025-02-22 12:21:45.068	2025-05-04 10:19:31.617	\N	PROFESSOR	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1740226904/gz6p71nwdzrrknvdolmc.png
\.


--
-- Data for Name: BlogLike; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."BlogLike" (id, "blogId", "userId", "isLike") FROM stdin;
cma6k5snz000ns0e7v4qqqdbl	cm7g661nx000jso899lkj01he	cma6k36um000ks0e7ly8lh8sj	t
cma9i2cgt0019s0e7hm0wna86	cm7g661nx000jso899lkj01he	cma9hinxv0011s0e79yuc9lqf	t
\.


--
-- Data for Name: Business; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."Business" (id, email, "companyName", description, website, "createdAt", "updatedAt", password, industry, location, "phoneNumber", "superAdminId", "profileImageUrl") FROM stdin;
cm9o502pp0001xgyttiq31o9z	abc@gmail.com	Test Name	Test Description	NA	2025-04-19 11:30:40.958	2025-04-19 11:31:17.376	$2b$10$.TKfH8/F7I3LvPygeJEw6eLLTCgyykMNvdbu8EQKo30jeTbMpXRma	Test Industry	India	\N	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1745062276/gtfm8xtrcjqv4ar4laxt.jpg
cm9s25ou60009cg8ia7ooomyi	Rasmittal@gmail.com	Independent consultant 	Consulting  and analysis for operational and long term planning for weather climate sensitive industry 	www.linkedin.com/in/rasmittal	2025-04-22 05:22:08.766	2025-04-22 05:22:08.766	$2b$10$.IwjtESLkhrmRK2PwaULYOAOaCE5k5Z8kpXI0dmj5A37jkb.ztlt.	Weather and climate data science	Australia 	\N	\N	
cm9sgwt8j000fcg8ik83cewt1	b20013@students.iitmandi.ac.in	HDFC bank	IndiaÔÇÖs largest retail private bank	ÔÇö	2025-04-22 12:15:08.803	2025-04-22 12:15:08.803	$2b$10$SNAik2STEgHgQue9h..9TetrIHKmHkrDsw01.4vyK1YFcAWFXsLv.	Finance	India	\N	\N	
cm9xxhsm4000yadsanrmmqy9z	ishanmsg@gmail.com	ABC	AI/ML	abc.xyz	2025-04-26 07:58:12.508	2025-04-26 07:58:12.508	$2b$10$tjrY9virvdas7zjUxSnzQOTS7lTXm03K0a.lgm21LholhFmHkV.ZS	LLC	India	\N	\N	
cma9hnayg0015s0e7tb7rsxzz	jibivev747@bocapies.com	Business	New company	www.bbpt.com	2025-05-04 10:07:49.816	2025-05-04 10:08:41.573	$2b$10$WDNXb/wwbLcAs1oM7lYkBeo8XVZ.kU5CDcWix3v.GQZqzn2EVBNm2	Pvt Ltd	India	\N	\N	
cmae74wss002ns0e78h39gkx6	saritaiitmandi@gmail.com	Infosys 	We r into development.	www.infosys.con	2025-05-07 17:12:26.38	2025-05-07 17:12:26.38	$2b$10$mHKNVHVKu9mF0DX.5jKTeOPicSCddSIflUSyHjM2ia2oNFJI1ad7K	Software	India	\N	\N	
\.


--
-- Data for Name: BusinessApplication; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."BusinessApplication" (id, "projectId", "businessId", name, email, "phoneNumber", description, "createdAt", status, resume) FROM stdin;
cm92p3n3k0059qkvp46tmb3kn	cm8o3t054000iqkvp8ct19zqx	cm7pybqii002ud9logmb2d51u	Infosys	saritaiitmandi@gmail.com	\N	Hi..would u like to work with Infosys.	2025-04-04 11:22:23.791	PENDING	
\.


--
-- Data for Name: ChatRoom; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."ChatRoom" (id, "createdAt", "updatedAt", "userOneId", "userOneType", "userTwoId", "userTwoType") FROM stdin;
cm5cnvq9o0009abobu9gjbdag	2024-12-31 16:07:07.453	2024-12-31 16:07:07.453	cm3yfb3it0001b2n1sqfw2but	professor	cm3yfb3it0001b2n1sqfw2but	professor
cm5co5fyq000gabobjzx9ib78	2024-12-31 16:14:40.659	2024-12-31 16:14:40.659	cm3yfb3it0001b2n1sqfw2but	professor	cm3x7lx9a001fk2bgyxdppgyy	student
cm5cpdslo000pabobbleshebw	2024-12-31 16:49:09.901	2024-12-31 16:49:09.901	cm3whl6y3000ck2bgbqb1ta1p	professor	cm3x7lx9a001fk2bgyxdppgyy	student
cm5cqqokw000uabobqjj5it6f	2024-12-31 17:27:10.833	2024-12-31 17:27:10.833	cm486fpm4001lmm36ssnd00jg	professor	cm3whl6y3000ck2bgbqb1ta1p	professor
cm5ctgj4d000zaboby3tjyvvd	2024-12-31 18:43:16.045	2024-12-31 18:43:16.045	cm4cd0elk0026ogcjttt1a4u9	professor	cm3whl6y3000ck2bgbqb1ta1p	professor
cm5ddvk570016abobzcf805ne	2025-01-01 04:14:49.531	2025-01-01 04:14:49.531	cm3x163ek0019k2bgzpilbry5	student	cm3whl6y3000ck2bgbqb1ta1p	professor
cm5ddx9900017abobm0x5id2r	2025-01-01 04:16:08.724	2025-01-01 04:16:08.724	cm3whl6y3000ck2bgbqb1ta1p	professor	cm3whl6y3000ck2bgbqb1ta1p	professor
cm5de7s06001dabob9t9cwsoc	2025-01-01 04:24:19.577	2025-01-01 04:24:19.577	cm4cwjpmo000ti7g0biyf08jn	professor	cm3whl6y3000ck2bgbqb1ta1p	professor
cm5dlpgew001habobfnombjnm	2025-01-01 07:54:01.689	2025-01-01 07:54:01.689	cm3whl6y3000ck2bgbqb1ta1p	professor	cm3yfb3it0001b2n1sqfw2but	professor
cm5domikv001oabobli4rugvi	2025-01-01 09:15:43.375	2025-01-01 09:15:43.375	cm3x163ek0019k2bgzpilbry5	student	cm3x163ek0019k2bgzpilbry5	student
cm5dtq7pr000e3c3trrzn7cma	2025-01-01 11:38:34	2025-01-01 11:38:34	cm3x7lx9a001fk2bgyxdppgyy	student	cm3x7lx9a001fk2bgyxdppgyy	student
cm5e1sty5000w3c3tbnj7s64i	2025-01-01 15:24:33.039	2025-01-01 15:24:33.039	cm4cd0elk0026ogcjttt1a4u9	professor	cm4cd0elk0026ogcjttt1a4u9	professor
cm5e1vxdr000x3c3txnf0fmk7	2025-01-01 15:26:57.471	2025-01-01 15:26:57.471	cm5e1nuc2000r3c3tqh68ok35	professor	cm5e1nuc2000r3c3tqh68ok35	professor
cm5e9vsc400273c3t8g861y3s	2025-01-01 19:10:47.86	2025-01-01 19:10:47.86	cm3yfb3it0001b2n1sqfw2but	professor	cm5e9ua1i00253c3tlmwsgkdw	student
cm5e9xuew002a3c3ta9pswji5	2025-01-01 19:12:23.864	2025-01-01 19:12:23.864	cm3x7lx9a001fk2bgyxdppgyy	student	cm5e9ua1i00253c3tlmwsgkdw	student
cm5eaitk00000scbozyj36php	2025-01-01 19:28:42.528	2025-01-01 19:28:42.528	cm52bwrb90003bp8q5mr325i1	student	cm3yfb3it0001b2n1sqfw2but	professor
cm5f23ocp000h12aa6hgs0wc4	2025-01-02 08:20:45.177	2025-01-02 08:20:45.177	cm5er37lw0003scbo2qihg6i3	student	cm5er37lw0003scbo2qihg6i3	student
cm5f9d0wa0009ykcpdmy237p3	2025-01-02 11:43:58.666	2025-01-02 11:43:58.666	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5e9ua1i00253c3tlmwsgkdw	student
cm5f9e23r000cykcp5qamhfwa	2025-01-02 11:44:46.888	2025-01-02 11:44:46.888	cm4cd0elk0026ogcjttt1a4u9	professor	cm5e9ua1i00253c3tlmwsgkdw	student
cm5fep49j0001kg0dcg4o55e1	2025-01-02 14:13:20.984	2025-01-02 14:13:20.984	cm5f56zak000q12aa9hlpyhv2	professor	cm3whl6y3000ck2bgbqb1ta1p	professor
cm5gk59o8000ykg0d9cbyb2v1	2025-01-03 09:33:38.745	2025-01-03 09:33:38.745	cm5gk4mec000wkg0duhnu5xhv	student	cm5gk4mec000wkg0duhnu5xhv	student
cm5gk8ezo000zkg0dtyd5sh4n	2025-01-03 09:36:05.604	2025-01-03 09:36:05.604	cm4cd0elk0026ogcjttt1a4u9	professor	cm5gk4mec000wkg0duhnu5xhv	student
cm5gx5kak002kkg0d449erxml	2025-01-03 15:37:47.516	2025-01-03 15:37:47.516	cm5f4v7o5000p12aad4mq6t78	student	cm3x163ek0019k2bgzpilbry5	student
cm5gxaday002lkg0dububrdku	2025-01-03 15:41:31.738	2025-01-03 15:41:31.738	cm5f11snp000b12aa6ka194g4	student	cm3x163ek0019k2bgzpilbry5	student
cm5jw9eot002rkg0dnwaz4l1k	2025-01-05 17:36:05.775	2025-01-05 17:36:05.775	cm5gk4mec000wkg0duhnu5xhv	student	cm3whl6y3000ck2bgbqb1ta1p	professor
cm5kn6cs30033kg0dsrd7soum	2025-01-06 06:09:32.978	2025-01-06 06:09:32.978	cm5e2w75l00153c3tqk6xv4cz	student	cm3whl6y3000ck2bgbqb1ta1p	professor
cm5l0q9lb0000tuofix0ss9wu	2025-01-06 12:28:56.976	2025-01-06 12:28:56.976	cm5e8zm1c001n3c3tyk0pg9h3	professor	cm3whl6y3000ck2bgbqb1ta1p	professor
cm5l0tnb70003tuofoe8req5y	2025-01-06 12:31:34.723	2025-01-06 12:31:34.723	cm5e1nuc2000r3c3tqh68ok35	professor	cm3whl6y3000ck2bgbqb1ta1p	professor
cm5l41w3c0008tuofq7ci47n0	2025-01-06 14:01:58.2	2025-01-06 14:01:58.2	cm5e9ua1i00253c3tlmwsgkdw	student	cm5e9ua1i00253c3tlmwsgkdw	student
cm5mcwbf1000wtuofgw7k1awb	2025-01-07 10:57:20.845	2025-01-07 10:57:20.845	cm5k8wxep002wkg0dq40qdd8h	professor	cm3whl6y3000ck2bgbqb1ta1p	professor
cm5nfrspv0017tuofudd5ux1k	2025-01-08 05:05:35.011	2025-01-08 05:05:35.011	cm5nfqniq0015tuofke1p4t77	student	cm5nfqniq0015tuofke1p4t77	student
cm5o91r9j0038tuofwq3ff9wf	2025-01-08 18:45:08.552	2025-01-08 18:45:08.552	cm3x163ek0019k2bgzpilbry5	student	cm3x7lx9a001fk2bgyxdppgyy	student
cm5pct0v1003ptuofozeoggy3	2025-01-09 13:18:05.725	2025-01-09 13:18:05.725	cm5pc0n8t003etuof2jw4mskz	student	cm5pc0n8t003etuof2jw4mskz	student
cm5qdvbm2007jtuofyp2qqdau	2025-01-10 06:35:38.762	2025-01-10 06:35:38.762	cm5jyzemb002ukg0dw4olbxle	business	cm4cwjpmo000ti7g0biyf08jn	professor
cm5qfo7jg007ktuofqoxyo7zd	2025-01-10 07:26:06.125	2025-01-10 07:26:06.125	cm4cwjpmo000ti7g0biyf08jn	professor	cm4cwjpmo000ti7g0biyf08jn	professor
cm5qg4pb9007ltuofeb6goyhh	2025-01-10 07:38:55.653	2025-01-10 07:38:55.653	cm4e0eqtl005zi7g0vq2q76z1	business	cm4cwjpmo000ti7g0biyf08jn	professor
cm5wdqyln000cu9hukhgc6fvr	2025-01-14 11:18:52.332	2025-01-14 11:18:52.332	cm5e2w75l00153c3tqk6xv4cz	student	cm5e2w75l00153c3tqk6xv4cz	student
cm5znhnaa004svhshrrtmxop0	2025-01-16 18:14:52.45	2025-01-16 18:14:52.45	cm5yzsjas000jvhsh5q6wzz28	student	cm5yzsjas000jvhsh5q6wzz28	student
cm60qn7rn00dovhshr42t79f5	2025-01-17 12:30:57.299	2025-01-17 12:30:57.299	cm4cd0elk0026ogcjttt1a4u9	professor	cm5zpxht9004xvhshsujcjwtl	professor
cm60qne0w00dpvhshwk4ytghc	2025-01-17 12:31:05.408	2025-01-17 12:31:05.408	cm5zpxht9004xvhshsujcjwtl	professor	cm5zpxht9004xvhshsujcjwtl	professor
cm687yaeo003ecc8fsu2jwasl	2025-01-22 18:09:50.64	2025-01-22 18:09:50.64	cm3x163ek0019k2bgzpilbry5	student	cm3yfb3it0001b2n1sqfw2but	professor
cm687z4hy003fcc8fc5kntf4k	2025-01-22 18:10:29.638	2025-01-22 18:10:29.638	cm66hmu7w0032cc8fd9urexbw	business	cm3yfb3it0001b2n1sqfw2but	professor
cm6getjtp0022j9dnomxicyoo	2025-01-28 11:44:16.285	2025-01-28 11:44:16.285	cm3yfb3it0001b2n1sqfw2but	professor	cm5pc0n8t003etuof2jw4mskz	student
cm6s743oy0004krjj5d8ruww9	2025-02-05 17:41:45.778	2025-02-05 17:41:45.778	cm4bhifae000z3vh5x9obrsdf	student	cm4bhifae000z3vh5x9obrsdf	student
cm7mycycu000wd9lovox5t8cb	2025-02-27 06:17:33.678	2025-02-27 06:17:33.678	cm7enqzeu003fci0u4wc8hxpe	student	cm7h6q8g3001sso89u7c7ua99	professor
cm7n6r65a001ad9lotofcmo4o	2025-02-27 10:12:33.886	2025-02-27 10:12:33.886	cm7enqzeu003fci0u4wc8hxpe	student	cm7bnt2gb000cci0ufm0bc3ji	professor
cm85h97lp0051d9locmueq1n8	2025-03-12 05:26:22.908	2025-03-12 05:26:22.908	cm7zycxdm004ed9lop1bzh8rf	student	cm7bnt2gb000cci0ufm0bc3ji	professor
cm8y14foz0024qkvptjdc5rqj	2025-04-01 05:00:05.363	2025-04-01 05:00:05.363	cm7h6q8g3001sso89u7c7ua99	professor	cm8y11d6n0022qkvpgc5li7vq	student
cm8yimy8u0032qkvpx4zc3f2n	2025-04-01 13:10:22.686	2025-04-01 13:10:22.686	cm7h6q8g3001sso89u7c7ua99	professor	cm8y560rg002cqkvpcl096t4j	student
cm92bx64p003oqkvpmwhtiv30	2025-04-04 05:13:26.855	2025-04-04 05:13:26.855	cm8y2m96j0027qkvplbl63jlf	student	cm7bnt2gb000cci0ufm0bc3ji	professor
cm92dwxq4003vqkvpb2126sdi	2025-04-04 06:09:15.196	2025-04-04 06:09:15.196	cm8siry7c0014qkvp5lpknqs4	student	cm7bnt2gb000cci0ufm0bc3ji	professor
cm92g1u8k0054qkvp0lhsu3qv	2025-04-04 07:09:03.188	2025-04-04 07:09:03.188	cm8xzj0v5001oqkvp8xq71nst	student	cm7bnt2gb000cci0ufm0bc3ji	professor
cm943uniz005pqkvp2z5ak90r	2025-04-05 11:03:04.859	2025-04-05 11:03:04.859	cm8ilujfa001586v8yi68ke17	student	cm7h6q8g3001sso89u7c7ua99	professor
cm945nqwl0087qkvpzwf6firb	2025-04-05 11:53:41.877	2025-04-05 11:53:41.877	cm91modb9003mqkvpqdw730kg	student	cm7bnt2gb000cci0ufm0bc3ji	professor
cm99kdykq00a9qkvpgz4siek6	2025-04-09 06:44:50.378	2025-04-09 06:44:50.378	cm7bnt2gb000cci0ufm0bc3ji	professor	cm99k8l2x00a7qkvp71r2c6f8	professor
cm99kmccx00acqkvpxsmk7yc4	2025-04-09 06:51:21.49	2025-04-09 06:51:21.49	cm91modb9003mqkvpqdw730kg	student	cm99k8l2x00a7qkvp71r2c6f8	professor
cm9b4656d000ld5abw8g6mboc	2025-04-10 08:46:24.182	2025-04-10 08:46:24.182	cm7enqzeu003fci0u4wc8hxpe	student	cm9b312ai000ed5ab4u4y5ecn	student
cm9b46wil000od5abojfzq7au	2025-04-10 08:46:59.613	2025-04-10 08:46:59.613	cm96vlh29009kqkvppassn8ds	student	cm7bnt2gb000cci0ufm0bc3ji	professor
cm9ccqtrw0017d5ab04mfcwiz	2025-04-11 05:34:12.285	2025-04-11 05:34:12.285	cm9bgi9km0011d5abtwvlfjy8	student	cm7bnt2gb000cci0ufm0bc3ji	professor
cm9cd4ypc001jd5abs7gmone7	2025-04-11 05:45:11.857	2025-04-11 05:45:11.857	cm8ilujfa001586v8yi68ke17	student	cm7bnt2gb000cci0ufm0bc3ji	professor
cm9cdbv2w001pd5abc0c5y8oc	2025-04-11 05:50:33.753	2025-04-11 05:50:33.753	cm8wde7500018qkvphzfy1u1c	student	cm7bnt2gb000cci0ufm0bc3ji	professor
cm9cr0ny8006qd5ab7r0lhfna	2025-04-11 12:13:45.921	2025-04-11 12:13:45.921	cm99u7rb800c4qkvpqgrj7f1y	professor	cm7bnt2gb000cci0ufm0bc3ji	professor
cm9d547pq007dd5abgbudw5bv	2025-04-11 18:48:26.126	2025-04-11 18:48:26.126	cm7h6q8g3001sso89u7c7ua99	professor	cm3whl6y3000ck2bgbqb1ta1p	professor
cm9d56o5r007gd5ab61jzw7jq	2025-04-11 18:50:20.751	2025-04-11 18:50:20.751	cm8g567pv000d86v8l7assu9z	professor	cm3whl6y3000ck2bgbqb1ta1p	professor
cm9d6hkhg007jd5ab8an9h6c8	2025-04-11 19:26:48.821	2025-04-11 19:26:48.821	cm9cyvogi0077d5ab6yr4e106	student	cm4cd0elk0026ogcjttt1a4u9	professor
cm9dsj139007td5ab9m0rr9zt	2025-04-12 05:43:48.55	2025-04-12 05:43:48.55	cm9bgi9km0011d5abtwvlfjy8	student	cm9dsgjaa007rd5ab7xsw66ch	student
cm9dxvjfy008ed5abhfirajwy	2025-04-12 08:13:30.286	2025-04-12 08:13:30.286	cm7h6q8g3001sso89u7c7ua99	professor	cm943jk4v005mqkvpishix2za	student
cm9id7vh900ahd5ablpq2a3cx	2025-04-15 10:34:04.701	2025-04-15 10:34:04.701	cm9bgi9km0011d5abtwvlfjy8	student	cm8y560rg002cqkvpcl096t4j	student
cm9k5sxo000bzd5ab1mav4cy6	2025-04-16 16:42:02.736	2025-04-16 16:42:02.736	cm9ejbjqx008kd5abyfe6ey4h	student	cm7h6q8g3001sso89u7c7ua99	professor
cm9l8c39m00dgd5abggs0nsda	2025-04-17 10:40:41.867	2025-04-17 10:40:41.867	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9l6dk1u00ckd5aby5ydgsy0	student
cm9pin5n5000fxgyt0ig1wwfx	2025-04-20 10:40:19.025	2025-04-20 10:40:19.025	cm9cyvogi0077d5ab6yr4e106	student	cm7h6q8g3001sso89u7c7ua99	professor
cm9sxcs9w0007adsae4mmrowd	2025-04-22 19:55:27.909	2025-04-22 19:55:27.909	cm8r0njis000xqkvph7uvdoul	student	cm9sk0d6v0001adsaiyitsmup	professor
cmadz11m8002bs0e7zw28znuc	2025-05-07 13:25:29.072	2025-05-07 13:25:29.072	cm7bnt2gb000cci0ufm0bc3ji	professor	cmadyb5tq001xs0e7yluijk27	student
cmagel8c80048s0e79hllhmya	2025-05-09 06:16:37.496	2025-05-09 06:16:37.496	cm7h6q8g3001sso89u7c7ua99	professor	cm8ykh11u003aqkvpxkle43wm	student
\.


--
-- Data for Name: Comment; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."Comment" (id, content, "blogId", "userType", "studentId", "professorId", "createdAt", "updatedAt", "businessId") FROM stdin;
cma9i2iye001ds0e7rpxevit4	Knowledgable	cm7g661nx000jso899lkj01he	STUDENT	cma9hinxv0011s0e79yuc9lqf	\N	2025-05-04 10:19:40.023	2025-05-04 10:19:40.023	\N
\.


--
-- Data for Name: Contact; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."Contact" (id, email, "fullName", subject, "phoneNumber", message, "createdAt") FROM stdin;
cm4vtgl5w0000ir7z1ogf12or	daniel.websolution9@gmail.com	Daniel Edwards	Question about your website.	8453630323	Hello,\n\nAfter your website went live, we checked your website and found several search engine optimization (SEO) errors. Due to these several errors we couldn't find your website in any of the major search engine platforms including Google, Bing and Safari. \n\nFixing these errors is easy and important for your website's online visibility. Ignoring them could lead to reduced traffic and low visibility of your website\n\nPlease respond to this email with your phone number and time availability for a quick phone call to discuss the solutions for fixing the errors.\n\nThanks\n\nDaniel Edwards	2024-12-19 21:11:13.7
cm5glsvjp002bkg0drwl05i1s	d22095@students.iitmandi.ac.in	Shivam Dubey	Unable to login	8922020900	i ma unable to login , pls help me out	2025-01-03 10:19:59.798
cm72eig0s002oppmyi8aw42hz	briannabelton.freeai@gmail.com	Brianna Belton	Re: Is Your Business Ready for the AI Revolution?	1201201200	"Hello, \n\nWant to see exactly how AI could benefit your business? \n\nhttps://freeaireports.com/ - provides free, custom analysis based on real industry data.\n\n5-minute assessment, instant results, practical insights - completely free and tailored to your business. \n\nTo know more reply, ( Yes )\n\nBest Wishes\nBrianna Belton | Sr. AI consultant\n\n\nReply STOP to opt out."\n	2025-02-12 21:06:34.008
cm7g66s0k000kso89ninlm3x8	probestem2024@gmail.com	Sarita Azad	hi		can i contact u	2025-02-22 12:22:19.207
\.


--
-- Data for Name: Discussion; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."Discussion" (id, title, description, category, subcategory, status, "studentId", upvotes, downvotes, "createdAt", "updatedAt", "superAdminId", "answerCount") FROM stdin;
cma9i203r0017s0e75e0g57kp	Ques	Test	Biology	Physiology	UNANSWERED	cma9hinxv0011s0e79yuc9lqf	1	0	2025-05-04 10:19:15.591	2025-05-04 10:20:17.305	\N	0
\.


--
-- Data for Name: Duration; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."Duration" (id, "startDate", "endDate") FROM stdin;
\.


--
-- Data for Name: Education; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."Education" (id, degree, institution, "passingYear", "studentId") FROM stdin;
cm92ev167004bqkvp9fd0cq16	BSc 	IIT Delhi 	2025	cm7h7gyrt002pso890fkrwepp
cm94gr6w4008yqkvp1w8wjdta	B.tech 	National Institute of technology, Tiruchrappalli	2022-2026	cm91modb9003mqkvpqdw730kg
cm7d4msgl0033ci0ueknnwmxl	Btech mechanical engineering 	IIT ROPAR	2027	cm7buwrcr001rci0u6t0vdses
cm96wwn4k009mqkvp1fozlc9i	B.SC	Chhatrapati Shahu Ji Maharaj University, Kanpur	2024	cm96vlh29009kqkvppassn8ds
cm96wwn4k009nqkvpt5q3jhrl	M.SC	Nit Hamirpur		cm96vlh29009kqkvppassn8ds
cm8e2c0vd005md9loyyxuvu0u	B.Tech. 	H.P.T.U.	2021	cm8e26tbz005id9loq3ev72ab
cm8e2c0vd005nd9lozva5n5ig	Masters In data science and management 	IIT Ropar and IIM Amritsar	2026	cm8e26tbz005id9loq3ev72ab
cm9aw6vvi0007d5aby5m59zpp	B.Sc.	Government Holkar (Model, Autonomous) Science College, Indore (M.P.)	2023	cm9avj0p00005d5abcji2laff
cm9aw6vvi0008d5ab52fpu77r	M.Sc.	Sant Longowal Institute of Engineering and Technology ,Longowal	2026	cm9avj0p00005d5abcji2laff
cm9cdljjl002vd5ab2o3y4bxr	B.Sc Mathematics (Hons.)	punjabi University patiala 	2015-2018	cm8ilujfa001586v8yi68ke17
cm9cdljjl002wd5ab2pdv6a9c	M.Sc Mathematics 	Jawaharlal Nehru University New Delphi 	2019-2021 	cm8ilujfa001586v8yi68ke17
cm9cdljjl002xd5abpshdtgu7	B.Ed (Mathematics & Computer Sci.)	Punjabi University Patiala	2021 -2023	cm8ilujfa001586v8yi68ke17
cm9cdljjl002yd5abasssyfey	Post-Graduate Diploma in Statistical mathods and analytics 	Indian Statistical Institute North East Center Tezpur 	2023-2024 	cm8ilujfa001586v8yi68ke17
cm9du7mbd0080d5abqs6sok7z	Btech	Rajasthan Technical University	2026	cm9cyvogi0077d5ab6yr4e106
cm9dwt8v6008dd5abmem2qpd4	Bachelor of Technology	Rajasthan Technical University, Kota	2026	cm9dwb54t0089d5abo5id54z3
cm9f92dyd008sd5abj4e67kkg	Btech 	Rajasthan Technical University	2026	cm9dsgjaa007rd5ab7xsw66ch
cm9fbzxrg009dd5ably6x4rx2	B.tech Metallurgical and Materials Engineering	Visvesvaraya National Institute of Technology	2027	cm9ejbjqx008kd5abyfe6ey4h
cm9fbzxrg009ed5abgtnxyx43	Intermediate	+2 Ramdhari Singh High School, Lakhisarai, Bihar	2022	cm9ejbjqx008kd5abyfe6ey4h
cm9fbzxrg009fd5aby78vvykc	Matriculation	T.M.V.M. Pawapuri, Nalanda, Bihar	2020	cm9ejbjqx008kd5abyfe6ey4h
cm8jobc5z004086v8c2kxhnoj	10th 	Notre Dame public school bettiah 	2020	cm8hq3hta000j86v8pfx6miy3
cm8jobc5z004186v8jdqr3c6q	12th 	Kathari public school 	2023	cm8hq3hta000j86v8pfx6miy3
cm8jobc5z004286v8n38njx75	bs-ms	Indian institude of science education and research	2028	cm8hq3hta000j86v8pfx6miy3
cm8r0ra9k0010qkvp03bkwlxo				cm8r0njis000xqkvph7uvdoul
cm8wdnheu001aqkvpdva5n3bu	B.tech	Manipal Institute of technology	2021-2025	cm8wde7500018qkvphzfy1u1c
cm9idd1n800aud5ab0aaar25p	B.Tech	VNIT Nagpur	2027	cm9i0nho4009rd5ab8w9n89fk
cm8y633gs002qqkvpulu6nrmr	Intermediate (Class XII)	Chattogram Bandar Mohila College 	2021	cm8y560rg002cqkvpcl096t4j
cm8y633gs002rqkvpznmrdhnh	Matriculation (Class X)	 Chittagong Port Authority GirlsÔÇÖ High School 	2018	cm8y560rg002cqkvpcl096t4j
cm9idd1n800avd5ab2eujafzz	Intermediate 	Modern public inter College, Raebareli 	2022	cm9i0nho4009rd5ab8w9n89fk
cm9idd1n800awd5abpu3qmwc5	Matriculation 	Modern public inter College, Raebareli 	2020	cm9i0nho4009rd5ab8w9n89fk
cm9mi7zyb00exd5abypsvr9in	BSMS	IISER Tirupati	2027	cm9l6dk1u00ckd5aby5ydgsy0
cmae7i5o5002os0e77wh95ah2	Int.Msc	CENTRAL UNIVERSITY OF RAJASTAN	2026	cmadyb5tq001xs0e7yluijk27
\.


--
-- Data for Name: EmailVerification; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."EmailVerification" (id, email, code, "expiresAt") FROM stdin;
cm9ee761w008fd5abs8xtxn9g	Santhukki@yahoo.com	336436	2025-04-12 15:51:26.657
cm9xz4np00011adsau5aum584	dushyanthada90@gmail.com	967620	2025-04-26 08:44:58.835
cm9y3uw8w0012adsabjte66w0	194vedantgupta@gmail.con	655090	2025-04-26 10:57:21.431
cm9y3xr580013adsau8arfpxl	194vedantgupta@gmail.com	398606	2025-04-26 10:59:34.795
cm8y2zcyn0029qkvpgmceis09	jhakhushi088@gmail.com	631509	2025-04-01 05:53:07.774
cm9za265x0017adsajbojwke3	muskankatiyar389@gmail.com	728325	2025-04-27 06:38:44.754
cm7bpl4f00014ci0u5gxkuic2	mobiletech@gmail.com	884670	2025-02-19 09:27:30.3
cm8ygs2ii0031qkvp3mx16hdx	prasheelsharma01@gmail.com	340321	2025-04-01 12:19:22.265
cma82foht000vs0e7jwrtmvhf	aimodel7303@gmail.com	987438	2025-05-03 10:15:13.695
cm7bxo6ec001yci0ur5t5r76x	21f3002439@ds.study.iitm.ac.in	343662	2025-02-19 13:13:49.762
cm7bxp5s0001zci0uhkhrdhrk	oamit7d@gmail.com	208748	2025-02-19 13:14:35.615
cma9he8yd000xs0e709y179y9	ujjwalbuild.spam@gmail.com	837760	2025-05-04 10:01:47.315
cm90ud5b9003fqkvpggleb03c	prishinihu23@gmail.com	285023	2025-04-03 04:15:13.026
cma9v1vyd001is0e7o9xen0w3	kshitishkumar26@gmail.com	309629	2025-05-04 16:24:05.218
cm9m7ln4y00esd5ab19kcdce4	abhi223335@gmail.com	817337	2025-04-18 03:08:54.082
cm9mk4msi00f4d5abwfzlme2m	santhukki@yahoo.com	938207	2025-04-18 08:59:35.489
cm9mu9qso00f5d5abme6cqvxf	styagi99@gmail.com	786197	2025-04-18 13:43:30.118
cmabd64ry001os0e7kymp387k	deepikaredhal@gmail.com	791628	2025-05-05 17:39:02.541
cmadme462001ps0e78woxkw6f	saritaazad@gmail.com	427356	2025-05-07 07:32:43.888
cm8ilkaz2001286v8f6kk5ybm	Kaursarab97@gmail.com	149859	2025-03-21 09:48:59.246
cm8lzo47i004886v803qqxqk3	v24029@students.iitmandi.ac.in	059229	2025-03-23 18:47:10.254
cmagzlg2o004as0e78z2c42pp	akmishra123@gmail.com	687821	2025-05-09 16:05:39.452
cmah6jhi5004bs0e7q2tlicrv	Rajiv@iitmandi.com	132133	2025-05-09 19:20:05.307
cm9ds8xch007nd5ablz1jznxb	lavishkatanwer000@gmail.com	760128	2025-04-12 05:36:57.136
cmaikqq90004hs0e71x2wmblq	rajeev@iitmandi.ac.oin	798844	2025-05-10 18:45:24.034
cm9wl0ref000ladsatplszu9i	zyanali056@gmail.com	143637	2025-04-25 09:22:16.21
cm9wmcc6i000madsavn0hn7mm	Chiragsinghal236@gmail.com	371381	2025-04-25 09:59:15.977
cm9wsujcq000nadsal00ofa2t	anshsinghal762@gmail.com	497489	2025-04-25 13:01:22.772
cm9wtd4j6000oadsa79rxnykt	almuneeb564@gmail.com	150663	2025-04-25 13:15:50.033
cm9wtente000qadsafg4dhng9	syedmuneebali_co22a7_56@dtu.ac.in	681060	2025-04-25 13:17:01.675
cm9wtfm72000radsa8zovutab	innowebfreelancers@gmail.com	683203	2025-04-25 13:17:46.236
cm9wtgktx000sadsa1y5ho896	dtutourists@gmail.com	496733	2025-04-25 13:18:31.124
cmaikuacc004is0e74egjxo1f	rajeev@iitmandi.ac.in	846794	2025-05-10 18:48:10.043
\.


--
-- Data for Name: Message; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."Message" (id, content, "mediaUrls", "mediaType", "senderId", "senderType", "chatRoomId", "isRead", "createdAt", "updatedAt") FROM stdin;
cm5cnw4bd000babobj594mfee	test	\N	\N	cm3yfb3it0001b2n1sqfw2but	professor	cm5cnvq9o0009abobu9gjbdag	f	2024-12-31 16:07:25.657	2024-12-31 16:07:25.657
cm5cnwaw9000dabobw6egkvn8	test	\N	\N	cm3yfb3it0001b2n1sqfw2but	professor	cm5cnvq9o0009abobu9gjbdag	f	2024-12-31 16:07:34.186	2024-12-31 16:07:34.186
cm5co1fd9000fabobdck4kras	test	\N	\N	cm3yfb3it0001b2n1sqfw2but	professor	cm5cnvq9o0009abobu9gjbdag	f	2024-12-31 16:11:33.261	2024-12-31 16:11:33.261
cm5co5sh2000iabobmvw03etj	test	\N	\N	cm3x7lx9a001fk2bgyxdppgyy	student	cm5co5fyq000gabobjzx9ib78	t	2024-12-31 16:14:56.871	2024-12-31 16:42:22.75
cm5co5z8c000kabob0s89u70f	test	\N	\N	cm3x7lx9a001fk2bgyxdppgyy	student	cm5co5fyq000gabobjzx9ib78	t	2024-12-31 16:15:05.629	2024-12-31 16:42:22.75
cm5co60sw000mabob2ks0f5qv	test	\N	\N	cm3x7lx9a001fk2bgyxdppgyy	student	cm5co5fyq000gabobjzx9ib78	t	2024-12-31 16:15:07.664	2024-12-31 16:42:22.75
cm5cpfkew000rabobo63bxpfc	hi	\N	\N	cm3x7lx9a001fk2bgyxdppgyy	student	cm5cpdslo000pabobbleshebw	t	2024-12-31 16:50:32.601	2024-12-31 17:08:52.839
cm5csnbvy000yabobkjgk2c0t	Hi	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5cqqokw000uabobqjj5it6f	f	2024-12-31 18:20:33.646	2024-12-31 18:20:33.646
cm5dqkjva0028abobgqa3vcgr	test	\N	\N	cm3yfb3it0001b2n1sqfw2but	professor	cm5co5fyq000gabobjzx9ib78	t	2025-01-01 10:10:10.966	2025-01-01 11:36:45.53
cm5drdxxh00013c3tjwxuzt8r	test	\N	\N	cm3yfb3it0001b2n1sqfw2but	professor	cm5co5fyq000gabobjzx9ib78	t	2025-01-01 10:33:02.213	2025-01-01 11:36:45.53
cm5drdz3l00033c3t9j0c1vou	tes	\N	\N	cm3yfb3it0001b2n1sqfw2but	professor	cm5co5fyq000gabobjzx9ib78	t	2025-01-01 10:33:03.73	2025-01-01 11:36:45.53
cm5drei0s00053c3t1qidoos3	test 5	\N	\N	cm3yfb3it0001b2n1sqfw2but	professor	cm5co5fyq000gabobjzx9ib78	t	2025-01-01 10:33:28.252	2025-01-01 11:36:45.53
cm5dto79800093c3t5ed67wdg	test	\N	\N	cm3x7lx9a001fk2bgyxdppgyy	student	cm5co5fyq000gabobjzx9ib78	t	2025-01-01 11:37:00.092	2025-01-01 11:37:00.137
cm5dtob7e000b3c3t0kp4m58h	test again	\N	\N	cm3yfb3it0001b2n1sqfw2but	professor	cm5co5fyq000gabobjzx9ib78	t	2025-01-01 11:37:05.21	2025-01-01 11:37:05.249
cm5dtoipn000d3c3tbc3esjv1	okay test report	\N	\N	cm3x7lx9a001fk2bgyxdppgyy	student	cm5co5fyq000gabobjzx9ib78	t	2025-01-01 11:37:14.939	2025-01-01 11:37:14.985
cm5cq3rk6000tabobxkqmi1he	Do u wotk on networks?	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5cpdslo000pabobbleshebw	t	2024-12-31 17:09:21.606	2025-01-01 11:37:30.655
cm5csmkqi000wabob2jmtfjeq	Why this chat coming here?	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5cpdslo000pabobbleshebw	t	2024-12-31 18:19:58.458	2025-01-01 11:37:30.655
cm5dtqj39000g3c3tgjqfgg4j	ok	\N	\N	cm3x7lx9a001fk2bgyxdppgyy	student	cm5dtq7pr000e3c3trrzn7cma	f	2025-01-01 11:38:48.741	2025-01-01 11:38:48.741
cm5dtqks8000i3c3tiokjeu74	test	\N	\N	cm3x7lx9a001fk2bgyxdppgyy	student	cm5dtq7pr000e3c3trrzn7cma	f	2025-01-01 11:38:50.936	2025-01-01 11:38:50.936
cm5dtqngp000k3c3tnuufl22c	tes	\N	\N	cm3x7lx9a001fk2bgyxdppgyy	student	cm5dtq7pr000e3c3trrzn7cma	f	2025-01-01 11:38:54.409	2025-01-01 11:38:54.409
cm5ddxvwe0019abobwrg5dkql	Hi	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5ddvk570016abobzcf805ne	t	2025-01-01 04:16:38.078	2025-01-01 14:17:31.683
cm5dscv0y00073c3titpefana	Hi	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5ddvk570016abobzcf805ne	t	2025-01-01 11:00:11.41	2025-01-01 14:17:31.683
cm5dzerby000m3c3tb5trhiyg	Hello Mam	\N	\N	cm3x163ek0019k2bgzpilbry5	student	cm5ddvk570016abobzcf805ne	t	2025-01-01 14:17:37.247	2025-01-01 15:21:04.374
cm5dzf3s6000o3c3t6gw31lv7	Now this works	\N	\N	cm3x163ek0019k2bgzpilbry5	student	cm5ddvk570016abobzcf805ne	t	2025-01-01 14:17:53.381	2025-01-01 15:21:04.374
cm5cthy9b0011abob1o9bq503	Hi	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5ctgj4d000zaboby3tjyvvd	t	2024-12-31 18:44:22.319	2025-01-01 15:50:39.731
cm5cti3c90013abobmhhhetgy	Whats up	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5ctgj4d000zaboby3tjyvvd	t	2024-12-31 18:44:28.905	2025-01-01 15:50:39.731
cm5d9rom70015abobkxc60lle	R u availble to talk	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5ctgj4d000zaboby3tjyvvd	t	2025-01-01 02:19:50.239	2025-01-01 15:50:39.731
cm5e2qjys00123c3tow2burrp	Yes	\N	\N	cm4cd0elk0026ogcjttt1a4u9	professor	cm5ctgj4d000zaboby3tjyvvd	t	2025-01-01 15:50:46.42	2025-01-01 15:51:24.601
cm5e2r26j00143c3txthqg5g0	Hhhlllooo	\N	\N	cm4cd0elk0026ogcjttt1a4u9	professor	cm5ctgj4d000zaboby3tjyvvd	t	2025-01-01 15:51:10.027	2025-01-01 15:51:24.601
cm5e9ythd002c3c3t7anitf9p	test	\N	\N	cm3x7lx9a001fk2bgyxdppgyy	student	cm5e9xuew002a3c3ta9pswji5	t	2025-01-01 19:13:09.313	2025-01-01 19:13:09.374
cm5e9wqia00293c3td414w1lw	test	\N	\N	cm5e9ua1i00253c3tlmwsgkdw	student	cm5e9vsc400273c3t8g861y3s	t	2025-01-01 19:11:32.147	2025-01-01 19:13:23.279
cm5e9z82q002e3c3tez2sl51p	hipkn	\N	\N	cm3yfb3it0001b2n1sqfw2but	professor	cm5e9vsc400273c3t8g861y3s	t	2025-01-01 19:13:28.227	2025-01-01 19:13:36.371
cm5e9zkyn002g3c3tfdi2w5zr	test	\N	\N	cm3x7lx9a001fk2bgyxdppgyy	student	cm5e9xuew002a3c3ta9pswji5	t	2025-01-01 19:13:44.928	2025-01-01 19:13:44.995
cm5e9zmz5002i3c3t7jz7xqnj	test	\N	\N	cm5e9ua1i00253c3tlmwsgkdw	student	cm5e9xuew002a3c3ta9pswji5	t	2025-01-01 19:13:47.538	2025-01-01 19:13:47.793
cm5e9zok2002k3c3thq6ejcux	test	\N	\N	cm3x7lx9a001fk2bgyxdppgyy	student	cm5e9xuew002a3c3ta9pswji5	t	2025-01-01 19:13:49.586	2025-01-01 19:13:49.647
cm5ea0jd0002m3c3t5mul83e9	hi	\N	\N	cm5e9ua1i00253c3tlmwsgkdw	student	cm5e9xuew002a3c3ta9pswji5	t	2025-01-01 19:14:29.508	2025-01-01 19:14:29.543
cm5dlppv3001jabobj95hlh80	hi	\N	\N	cm3yfb3it0001b2n1sqfw2but	professor	cm5dlpgew001habobfnombjnm	t	2025-01-01 07:54:13.935	2025-01-02 00:35:08.502
cm5f8pkem0001ykcp0kgn2c80	test	\N	\N	cm3x7lx9a001fk2bgyxdppgyy	student	cm5e9xuew002a3c3ta9pswji5	t	2025-01-02 11:25:44.206	2025-01-02 11:26:00.575
cm5f99wpu0004ykcpn8tcysrl	hi	\N	\N	cm3x7lx9a001fk2bgyxdppgyy	student	cm5dtq7pr000e3c3trrzn7cma	f	2025-01-02 11:41:33.282	2025-01-02 11:41:33.282
cm5f9bkl10006ykcpfnv2nbjm	test	\N	\N	cm5e9ua1i00253c3tlmwsgkdw	student	cm5e9xuew002a3c3ta9pswji5	t	2025-01-02 11:42:50.87	2025-01-02 11:43:05.357
cm5f9c1md0008ykcpm95wmrs8	hi	\N	\N	cm3x7lx9a001fk2bgyxdppgyy	student	cm5e9xuew002a3c3ta9pswji5	t	2025-01-02 11:43:12.949	2025-01-02 11:43:26.086
cm5f9d72a000bykcptbb0jqwp	hii	\N	\N	cm5e9ua1i00253c3tlmwsgkdw	student	cm5f9d0wa0009ykcpdmy237p3	t	2025-01-02 11:44:06.658	2025-01-02 11:45:35.992
cm5f9jkff000oykcpsb4454t1	Hi	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5f9d0wa0009ykcpdmy237p3	t	2025-01-02 11:49:03.915	2025-01-02 11:49:09.645
cm5f9hlxs000kykcpedvrslkd	hi	\N	\N	cm3x7lx9a001fk2bgyxdppgyy	student	cm5e9xuew002a3c3ta9pswji5	t	2025-01-02 11:47:32.56	2025-01-02 18:03:41.491
cm5f9gwc8000gykcpu6g8f6ci	Hi	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5dlpgew001habobfnombjnm	t	2025-01-02 11:46:59.384	2025-01-03 06:30:28.873
cm5f9hhmp000iykcpwu7bevcz	R u availble to talk.	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5dlpgew001habobfnombjnm	t	2025-01-02 11:47:26.976	2025-01-03 06:30:28.873
cm5fgtljb0009kg0d85ezf4j3	Shivam signup as a student	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5fep49j0001kg0dcg4o55e1	t	2025-01-02 15:12:49.223	2025-01-03 09:29:26.82
cm5gkia500011kg0dszpiqdga	Hello	\N	\N	cm5gk4mec000wkg0duhnu5xhv	student	cm5gk59o8000ykg0d9cbyb2v1	f	2025-01-03 09:43:45.875	2025-01-03 09:43:45.875
cm5f9ji1w000mykcpjuxzyjm9	test	\N	\N	cm5e9ua1i00253c3tlmwsgkdw	student	cm5f9d0wa0009ykcpdmy237p3	t	2025-01-02 11:49:00.836	2025-01-03 11:51:08.385
cm5jwa2lw002tkg0dq1m4lq33	Hi ..pl complete ur profile	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5jw9eot002rkg0dnwaz4l1k	f	2025-01-05 17:36:36.788	2025-01-05 17:36:36.788
cm5e2wiis00173c3tk0309iyx	Hi	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5ctgj4d000zaboby3tjyvvd	t	2025-01-01 15:55:24.484	2025-01-16 14:19:50.235
cm5f9ee06000eykcpyx0w14fm	hello	\N	\N	cm5e9ua1i00253c3tlmwsgkdw	student	cm5f9e23r000cykcp5qamhfwa	t	2025-01-02 11:45:02.31	2025-01-19 14:42:27.976
cm9cfmllx005qd5abt2f61iza	I accepted it	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:54:53.925	2025-04-11 07:05:45.071
cm9cdomia0037d5abcg0bhlxb	I replied to ur post here	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cd4ypc001jd5abs7gmone7	t	2025-04-11 06:00:29.17	2025-04-11 07:08:12.611
cm5l0r6r50002tuofvdro2sc3	Hi	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5l0q9lb0000tuofix0ss9wu	f	2025-01-06 12:29:39.953	2025-01-06 12:29:39.953
cm5l0tzuz0005tuofr9n64b91	Hi	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5l0tnb70003tuofoe8req5y	f	2025-01-06 12:31:50.987	2025-01-06 12:31:50.987
cm5mcwog2000ytuofudi0dknu	hi	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5mcwbf1000wtuofgw7k1awb	t	2025-01-07 10:57:37.73	2025-01-08 08:26:20.252
cm5l43abu000atuofybfacqe7	test	\N	\N	cm5e9ua1i00253c3tlmwsgkdw	student	cm5e9xuew002a3c3ta9pswji5	t	2025-01-06 14:03:03.306	2025-01-08 18:37:20.495
cm5kn6v2e0035kg0dw4j2aw5g	Pl add ur pic and edit ur profile	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5kn6cs30033kg0dsrd7soum	t	2025-01-06 06:09:56.678	2025-01-14 10:23:48.541
cm5wbufbw000bu9huk7ok4v9q	sure, maam	\N	\N	cm5e2w75l00153c3tqk6xv4cz	student	cm5kn6cs30033kg0dsrd7soum	t	2025-01-14 10:25:34.747	2025-01-15 17:18:15.889
cm5y618vl000vu9hu7njensug	R u not able to do?	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5kn6cs30033kg0dsrd7soum	t	2025-01-15 17:18:27.633	2025-01-16 10:03:42.443
cm5fetj410003kg0du1zbdjwx	Hi .tell ur student to sign up as a student	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5ctgj4d000zaboby3tjyvvd	t	2025-01-02 14:16:46.849	2025-01-16 14:19:50.235
cm5z5y55o000nvhshrx2f3l71	yes maam	\N	\N	cm5e2w75l00153c3tqk6xv4cz	student	cm5kn6cs30033kg0dsrd7soum	t	2025-01-16 10:03:49.02	2025-01-16 15:40:03.087
cm5z5z2pl000pvhshtsbdmuhu	While editing my profile, the changes are not getting save.	\N	\N	cm5e2w75l00153c3tqk6xv4cz	student	cm5kn6cs30033kg0dsrd7soum	t	2025-01-16 10:04:32.505	2025-01-16 15:40:03.087
cm63q8qai00iyvhshsc4jbl62	Hi Vishal..notifications of webinar and discussion forum both are not going.	\N	\N	cm4cd0elk0026ogcjttt1a4u9	professor	cm5f9e23r000cykcp5qamhfwa	f	2025-01-19 14:42:59.993	2025-01-19 14:42:59.993
cm66jagwn0035cc8f0zbmvzzh	hi	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm5ddx9900017abobm0x5id2r	f	2025-01-21 13:51:42.358	2025-01-21 13:51:42.358
cm687zc4t003hcc8fof23p9c7	hi	\N	\N	cm3yfb3it0001b2n1sqfw2but	professor	cm687z4hy003fcc8fc5kntf4k	f	2025-01-22 18:10:39.533	2025-01-22 18:10:39.533
cm92g59m00056qkvp58sj9u6l	Please update ur profile and put a profile pic	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm92g1u8k0054qkvp0lhsu3qv	f	2025-04-04 07:11:43.08	2025-04-04 07:11:43.08
cm8yiv14u0034qkvp55nw6q1q	Good Afternoon Sir. I hope you are doing well.Thank you for your response and for guiding me to sign up on Probestem. As per your suggestion, I have created my account and updated my profile with my research interests.  I would love to contribute to any ongoing projects related to dielectric and magnetic glass materials for electrical applications. If there is a possibility to collaborate in an online mode, I am eager to assist with literature review, data analysis, or any computational work as required.  Please let me know if there are any available opportunities where I can contribute remotely. Looking forward to your guidance.	\N	\N	cm8y560rg002cqkvpcl096t4j	student	cm8yimy8u0032qkvpx4zc3f2n	t	2025-04-01 13:16:39.678	2025-04-05 11:03:09.322
cm92e6b050040qkvpcllilwfr	yeh message kab ka hei	\N	\N	cm7enqzeu003fci0u4wc8hxpe	student	cm7mycycu000wd9lovox5t8cb	t	2025-04-04 06:16:32.309	2025-04-05 11:03:57.944
cm7mydyoi000yd9lo8oirqfsg	hi	\N	\N	cm7h6q8g3001sso89u7c7ua99	professor	cm7mycycu000wd9lovox5t8cb	t	2025-02-27 06:18:20.754	2025-02-27 06:18:22.349
cm7mye1wh0010d9lo8m0m7brq	hi	\N	\N	cm7enqzeu003fci0u4wc8hxpe	student	cm7mycycu000wd9lovox5t8cb	t	2025-02-27 06:18:24.93	2025-02-27 06:18:37.37
cm85haqjb0053d9logwegkbzr	Hi Nikhil, nice to see that u did sign up...do let me know if u find the platform useful? anf from where u got to know about it	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm85h97lp0051d9locmueq1n8	f	2025-03-12 05:27:34.103	2025-03-12 05:27:34.103
cm92dxng2003xqkvpudtugc6u	Hi Udit, please complete ur profile. and put a pic	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm92dwxq4003vqkvpb2126sdi	f	2025-04-04 06:09:48.531	2025-04-04 06:09:48.531
cm7mye4240012d9loruuxgtfc	khana kyaa	\N	\N	cm7h6q8g3001sso89u7c7ua99	professor	cm7mycycu000wd9lovox5t8cb	t	2025-02-27 06:18:27.725	2025-04-04 06:16:08.196
cm7myeihz0014d9louzz8hikx	kya banaya	\N	\N	cm7h6q8g3001sso89u7c7ua99	professor	cm7mycycu000wd9lovox5t8cb	t	2025-02-27 06:18:46.44	2025-04-04 06:16:08.196
cm92bxzdr003qqkvpt9ixwj5e	Hi Pranav. Please complete your profile and upload a pic.	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm92bx64p003oqkvpmwhtiv30	t	2025-04-04 05:14:04.767	2025-04-07 06:32:33.964
cm943yuym005rqkvp111r0mkb	Please post your requirmnet from ur profile...It will appear in Project opening page	\N	\N	cm7h6q8g3001sso89u7c7ua99	professor	cm8yimy8u0032qkvpx4zc3f2n	t	2025-04-05 11:06:21.118	2025-04-07 18:02:22.142
cm99keg4t00abqkvpkfs0gmiv	hello	\N	\N	cm99k8l2x00a7qkvp71r2c6f8	professor	cm99kdykq00a9qkvpgz4siek6	t	2025-04-09 06:45:13.134	2025-04-09 08:34:11.278
cm9b46a9e000nd5abglpkxqh4	test	\N	\N	cm9b312ai000ed5ab4u4y5ecn	student	cm9b4656d000ld5abw8g6mboc	f	2025-04-10 08:46:30.771	2025-04-10 08:46:30.771
cm9b4aics000sd5abbo0p6qkl	test	\N	\N	cm9b312ai000ed5ab4u4y5ecn	student	cm9b4656d000ld5abw8g6mboc	f	2025-04-10 08:49:47.885	2025-04-10 08:49:47.885
cm9cd5l4y001ld5ab763dqdz0	Hi...do u want to come here for Internship? for In May-June?	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cd4ypc001jd5abs7gmone7	t	2025-04-11 05:45:40.93	2025-04-11 05:48:32.65
cm9cd6h0r001nd5ab74yscl8j	Phd admissions are based on Interviews and performance ...I want to make sure u really know programming and have interest in my field	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cd4ypc001jd5abs7gmone7	t	2025-04-11 05:46:22.251	2025-04-11 05:48:32.65
cm9cdc9y8001rd5ab1yxsdhav	what is the durattion for which u can be here?	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 05:50:53.024	2025-04-11 05:51:18.857
cm9cdd5g5001td5abt7qbysc9	r u online ?	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 05:51:33.846	2025-04-11 05:51:51.952
cm9cddngi001vd5ab73rm9t1o	yes mam	\N	\N	cm8wde7500018qkvphzfy1u1c	student	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 05:51:57.187	2025-04-11 05:52:26.39
cm9cddwfz001xd5ab9rshq4sq	so tell me	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 05:52:08.832	2025-04-11 05:54:01.426
cm9cdelk00021d5abihxowasj	2 months , and if you like my work i am ready to work as a jrf also	\N	\N	cm8wde7500018qkvphzfy1u1c	student	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 05:52:41.376	2025-04-11 05:59:20.782
cm9cdesm20023d5abw1p8lu4h	june 1st week?	\N	\N	cm8wde7500018qkvphzfy1u1c	student	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 05:52:50.523	2025-04-11 05:59:20.782
cm9cdfsdg0027d5abuev9yz2h	no i mean as a project associate or research associate	\N	\N	cm8wde7500018qkvphzfy1u1c	student	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 05:53:36.868	2025-04-11 05:59:20.782
cm9ccrb6o001bd5abs6d6556c	hi	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 05:34:34.848	2025-04-11 06:12:04.027
cm9cff7bf005gd5abwziwpyg6	what did u do ...there are three options	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:49:08.811	2025-04-11 06:55:34.521
cm9cfmfmp005od5abxhb8sbf8	Sorry there were three options	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:54:46.178	2025-04-11 07:05:45.071
cm9cdovpm0039d5abc13fhv27	can u see in ur projects and repond	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cd4ypc001jd5abs7gmone7	t	2025-04-11 06:00:41.099	2025-04-11 07:08:12.611
cm9b481wo000qd5abv39vv2s6	hi	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9b46wil000od5abojfzq7au	t	2025-04-10 08:47:53.257	2025-04-11 11:33:25.592
cm97dpsr1009uqkvpjwbuu9j1	Ok sir.	\N	\N	cm8y560rg002cqkvpcl096t4j	student	cm8yimy8u0032qkvpx4zc3f2n	t	2025-04-07 18:02:33.037	2025-04-15 15:35:57.069
cm9cde7d5001zd5ab3iigjj95	when do u want to come here..i have to arrange for a hostel	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 05:52:22.985	2025-04-11 05:54:01.426
cm9cdfco70025d5abezlz9u9v	u mean PHD?	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 05:53:16.519	2025-04-11 05:54:01.426
cm9cdg1ia0029d5ab3vdyao31	ok	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 05:53:48.707	2025-04-11 05:54:01.426
cm9cdi7l1002jd5ab9vrgcghw	read my papers its on sustainable climate ..i m working with NASA ..i only need serious studnets ...please dont come for time pass ..I m really busy ..it will waste ur time and money	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 05:55:29.893	2025-04-11 05:55:55.501
cm9cdk6z4002ld5ab09q2inqo	i will do a meet once u read	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 05:57:02.416	2025-04-11 05:57:38.137
cm9cdg9pm002dd5abnoy1slim	Yess	\N	\N	cm8wde7500018qkvphzfy1u1c	student	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 05:53:59.338	2025-04-11 05:59:20.782
cm9cdgw55002fd5ab05zxwk23	Mam can you please tell me what exactly the project will be?	\N	\N	cm8wde7500018qkvphzfy1u1c	student	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 05:54:28.409	2025-04-11 05:59:20.782
cm9cdk9qz002nd5abvc1xgjtr	yes mam, I really want to learn and work	\N	\N	cm8wde7500018qkvphzfy1u1c	student	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 05:57:06.011	2025-04-11 05:59:20.782
cm9cdkhbl002pd5abulo1ld7b	okay mam i will read your papers	\N	\N	cm8wde7500018qkvphzfy1u1c	student	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 05:57:15.825	2025-04-11 05:59:20.782
cm9cdg5bo002bd5abwlluxlyu	Yes Mam, i will give my best if iit mandi shortlist criteria matches my eligibility.	\N	\N	cm8ilujfa001586v8yi68ke17	student	cm9cd4ypc001jd5abs7gmone7	t	2025-04-11 05:53:53.652	2025-04-11 05:59:39.753
cm9cdhjab002hd5abdnn5uu6m	Here, my internship will be completed end of june.	\N	\N	cm8ilujfa001586v8yi68ke17	student	cm9cd4ypc001jd5abs7gmone7	t	2025-04-11 05:54:58.403	2025-04-11 05:59:39.753
cm9cdl09f002sd5abjze8h41n	I replied to ur post here ..go to ur projects and  reply	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 05:57:40.371	2025-04-11 06:00:02.273
cm9cdlh3k002ud5abycbl0goq	let me see if the portal working	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 05:58:02.192	2025-04-11 06:00:02.273
cm9cdng590033d5ab5w9lziq8	I am not able to reply on my project portal	\N	\N	cm8wde7500018qkvphzfy1u1c	student	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 05:59:34.269	2025-04-11 06:01:01.425
cm9cdta37003gd5ab1j2e1kiw	go to ur profile	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 06:04:06.356	2025-04-11 06:05:35.739
cm9cdtfo6003id5ab1m3gexd1	see my proposals	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 06:04:13.59	2025-04-11 06:05:35.739
cm9cdw3n9003md5abjnqc7p5b	yeah got it	\N	\N	cm8wde7500018qkvphzfy1u1c	student	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 06:06:17.973	2025-04-11 06:06:58.003
cm9cdx5fh003od5abgd24h6vf	ok did u reply	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 06:07:06.941	2025-04-11 06:07:17.031
cm9cdxwc6003qd5ab824cjgb3	yeah i got it	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 06:07:41.814	2025-04-11 06:07:54.049
cm9ce4idk003vd5absgo40gn5	Hi, good morning!	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:12:50.313	2025-04-11 06:16:01.997
cm9cdya6g003sd5ab5kg44xe8	yes mam	\N	\N	cm8wde7500018qkvphzfy1u1c	student	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-11 06:07:59.753	2025-04-11 06:20:23.998
cm9ce8oaz003xd5abncljk4zf	Hi	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:16:04.619	2025-04-11 06:23:39.669
cm9ce97k8003zd5abtotc8c7a	tell me when do u want to come here	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:16:29.576	2025-04-11 06:23:39.669
cm9ce9pqi0041d5abfg6yz4h2	can u self sponser urself for hostel and food	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:16:53.131	2025-04-11 06:23:39.669
cm9ceizkp0045d5abhcdcupw9	I can come anytime between May-July	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:24:05.786	2025-04-11 06:27:02.27
cm9cejaph0047d5abhcfix2iu	Yes I can sponsor myself	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:24:20.214	2025-04-11 06:27:02.27
cm9cekext004bd5abr0qqlr1h	Okay, Ma'am. Please let me know the timing of the meeting; I'll be there.	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:25:12.354	2025-04-11 06:27:02.27
cm9celk2z004hd5abrijonlnb	Ok	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:26:05.675	2025-04-11 06:27:02.27
cm9ceiyxh0043d5ab7jge94bw	hello	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:24:04.949	2025-04-11 06:27:42.382
cm9cejp090049d5abizmrqb7r	okay then i will do a meet with u and see	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:24:38.745	2025-04-11 06:27:42.382
cm9ceksvi004dd5ab7qykku3t	just post ur requirment here	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:25:30.415	2025-04-11 06:27:42.382
cm9cel5ic004fd5abjlt8rsae	i m checking if the portal is successfully working	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:25:46.788	2025-04-11 06:27:42.382
cm9ceoqn60051d5abuduin6wq	wait	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:28:34.147	2025-04-11 06:33:25.22
cm9cepntl0057d5ab66y0ppiu	did u get a notification	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:29:17.146	2025-04-11 06:33:25.22
cm9cezpcv005cd5ab809yjaxi	reposnd to that	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:37:05.695	2025-04-11 06:38:51.863
cm9cenoxi004zd5ab8ia6e9mj	Done	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:27:45.27	2025-04-11 06:42:55.105
cm9cev4cn005ad5abcvextlks	yes	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:33:31.847	2025-04-11 06:42:55.105
cm9cf0yg5005ed5ab18c0hify	done	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:38:04.134	2025-04-11 06:42:55.105
cm9cfl642005kd5abfcjlg6x2	Mam it was just one option to accept it	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 06:53:47.186	2025-04-11 07:05:45.071
cm9cdo1490035d5abv338kyo1	ok	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cd4ypc001jd5abs7gmone7	t	2025-04-11 06:00:01.45	2025-04-11 07:08:12.611
cm9cg0ppt005sd5abyhe1qjew	ok fine	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 07:05:52.433	2025-04-11 07:11:29.93
cm9cfkeb0005id5abjtg52drk	U applied through online application ..its good but i m not sure if u wil get the chance boz fellowship is limited....if u dont get felllowship ..wil u come on ur expense?	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9b46wil000od5abojfzq7au	t	2025-04-11 06:53:11.148	2025-04-11 11:33:25.592
cm9cdp6i2003bd5ab8mi9v2ck	I m checking it the portal working	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cd4ypc001jd5abs7gmone7	t	2025-04-11 06:00:55.082	2025-04-11 07:08:12.611
cm9cg82yh0060d5abaom6eq2y	yes	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 07:11:36.186	2025-04-11 07:15:49.24
cm9cg4e24005ud5abmi315asy	ok mam	\N	\N	cm8ilujfa001586v8yi68ke17	student	cm9cd4ypc001jd5abs7gmone7	t	2025-04-11 07:08:43.948	2025-04-11 07:18:53.312
cm9cgfb920062d5abj89nk7ma	hello	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 07:17:13.526	2025-04-11 07:25:37.921
cm9cgfjyh0064d5ab1z890ztr	when did  u say u can come here	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 07:17:24.81	2025-04-11 07:25:37.921
cm9cgqpe90068d5abw7zka90o	Mam my summer vacation starts from 1st of May	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 07:26:05.073	2025-04-11 07:28:25.885
cm9cgr6i7006ad5abfs9seafm	I can be there from Start of May till end of June	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 07:26:27.248	2025-04-11 07:28:25.885
cm9cgu5lw006cd5abmss9ad55	our is from 15th May	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 07:28:46.052	2025-04-11 07:31:27.919
cm9cgwn10006ed5abx64ougmk	Yes I can join from mid May	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 07:30:41.941	2025-04-11 07:33:01.183
cm9cgxabm006gd5abj8bj1p33	I live in Delhi so it wont be a problem from me to travel	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 07:31:12.131	2025-04-11 07:33:01.183
cm9ch3ftg006id5abn5zvjvn0	ok	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 07:35:59.188	2025-04-11 07:36:11.895
cm9ch4mw1006kd5ab59ika9pi	yes	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 07:36:55.009	2025-04-11 08:12:41.129
cm9b4c2yn000ud5abotsaofs8	hi	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9b46wil000od5abojfzq7au	t	2025-04-10 08:51:01.232	2025-04-11 11:33:25.592
cm9cq47gr006pd5ab3uemtlgi	yes mam	\N	\N	cm96vlh29009kqkvppassn8ds	student	cm9b46wil000od5abojfzq7au	t	2025-04-11 11:48:31.563	2025-04-11 18:20:13.808
cm9d54kt1007fd5abf0g9bafb	Hi	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm9d547pq007dd5abgbudw5bv	f	2025-04-11 18:48:43.093	2025-04-11 18:48:43.093
cm9d56w8b007id5abgelrawmd	Hi	\N	\N	cm3whl6y3000ck2bgbqb1ta1p	professor	cm9d56o5r007gd5ab61jzw7jq	f	2025-04-11 18:50:31.212	2025-04-11 18:50:31.212
cm9d6hzee007ld5ab8uxa1lkj	Can u put ur profile pic	\N	\N	cm4cd0elk0026ogcjttt1a4u9	professor	cm9d6hkhg007jd5ab8an9h6c8	f	2025-04-11 19:27:08.151	2025-04-11 19:27:08.151
cm9cvkiue006td5abpze1zcdu	Hello Mam	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 14:21:10.885	2025-04-12 18:09:42.727
cm9cvmw3u006vd5abpq3v6r34	Regarding the confirmation, can I get an official invitation from your side?	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-11 14:23:01.386	2025-04-12 18:09:42.727
cm9egiaxa008hd5ab7sp2jeta	mam, where can I find your latest paper on climate?	\N	\N	cm8wde7500018qkvphzfy1u1c	student	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-12 16:55:05.422	2025-04-15 13:19:51.147
cm9hengsj009od5abot6361fg	I will ask tomow about the accommodation first.	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-14 18:26:25.602	2025-04-15 21:52:13.248
cm9id9nzu00aod5ab3tvsfw1h	Good Afternoon Sir. I'm Atoshi Ghosh, a third-year B.Tech student in Mechanical Engineering at Sardar Vallabhbhai National Institute of Technology (SVNIT), Surat, and ICCR Scholarship holder AY 2021-2022 and  also an international student from Bangladesh. I recently came across the summer internship opportunity in Data Analytics under your guidance. Although I was unable to formally apply due to timing constraints, I am truly interested in this field and would be grateful if you would kindly consider my profile for any possible opportunity.  I am a third-year B.Tech student in Mechanical Engineering at NIT Surat with a strong academic and research background. My previous internships at IIT Guwahati and IIT Ropar involved advanced computational techniques like Artificial Neural Networks, Particle Swarm Optimization, and experimental research on machining parameters in Wire EDM. These experiences have enhanced my analytical mindset, data interpretation skills, and technical writing abilities.  Currently, IÔÇÖm also working on a review paper related to nanocomposite materials using alumina oxide with epoxy, which involves analyzing over 50+ research papers ÔÇö further sharpening my data extraction and synthesis capabilities.  In addition, I have beginner-level experience with Python, Excel, MATLAB, and COMSOL Multiphysics, and I am eager to deepen my understanding in data analytics. IÔÇÖm highly motivated, a quick learner, and would be excited to contribute to any project you deem fit.  Please let me know if there is any way I can still be considered. I would be happy to share my CV or any supporting documents if needed.  Thank you for your time and consideration.	\N	\N	cm8y560rg002cqkvpcl096t4j	student	cm9id7vh900ahd5ablpq2a3cx	t	2025-04-15 10:35:28.314	2025-04-15 21:52:38.427
cm9ij5f8e00b0d5ab767cjd7c	Google scholar	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-15 13:20:08.029	2025-04-16 07:54:59.721
cm9k5uolt00c1d5absorbr37q	Hi..we dont have fund right now to support your internship financially. If you can self sponser, please let me know.	\N	\N	cm7h6q8g3001sso89u7c7ua99	professor	cm9k5sxo000bzd5ab1mav4cy6	f	2025-04-16 16:43:24.305	2025-04-16 16:43:24.305
cm9jmmaw000bjd5abu44q74pc	Okay mam	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-16 07:45:00.575	2025-04-16 17:35:27.284
cm9jmmlkp00bld5abpogvwajo	Waiting for your update	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-16 07:45:14.426	2025-04-16 17:35:27.284
cm9k7qhvo00c7d5abrmd7uw2d	From my side it is fine, but i dont know when Instiuute will confirm accomdation	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-16 17:36:08.196	2025-04-16 18:54:07.272
cm9k7vig200c9d5abaqwnub3e	Can u complete ur profile here	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-16 17:40:02.21	2025-04-16 18:54:07.272
cm9jn040u00bod5ab38wcgv3v	I have read all of your papers, the topic is very interesting. Mam, let me know what is the next step	\N	\N	cm8wde7500018qkvphzfy1u1c	student	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-16 07:55:44.863	2025-04-17 08:38:48.19
cm9kaj88x00cbd5ab0nv3rcv7	Okay will do	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-16 18:54:27.969	2025-04-17 08:39:15.568
cm9kajozt00cdd5abcy51cqxb	IÔÇÖll wait for you update regarding accommodation	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-16 18:54:49.674	2025-04-17 08:39:15.568
cm9l3zv2y00cid5abdl5avn0t	u will have to wait until i have confirmation of hostel from the institute	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-17 08:39:12.922	2025-04-17 12:39:08.429
cm9l7ss2c00d1d5ab9nbdqv58	okay mam	\N	\N	cm8wde7500018qkvphzfy1u1c	student	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-17 10:25:40.884	2025-04-17 16:34:26.039
cm9lmqtkh00dtd5ab164leruy	No ma'am I have not filled the application form for Internship at IIT Mandi	\N	\N	cm9l6dk1u00ckd5aby5ydgsy0	student	cm9l8c39m00dgd5abggs0nsda	t	2025-04-17 17:24:03.762	2025-04-17 17:33:55.39
cm9ln3uji00dvd5abxmqh8gkt	then if u want to come here..u will have to self fund	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9l8c39m00dgd5abggs0nsda	t	2025-04-17 17:34:11.55	2025-04-17 19:01:02.341
cm9lq9dyq00e1d5abwbf0mx0m	How much is the hostel and mess charges at IIT mandi	\N	\N	cm9l6dk1u00ckd5aby5ydgsy0	student	cm9l8c39m00dgd5abggs0nsda	t	2025-04-17 19:02:28.851	2025-04-17 19:03:15.615
cm9lqajf300e3d5ab20xicylk	ard 10k	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9l8c39m00dgd5abggs0nsda	t	2025-04-17 19:03:22.576	2025-04-17 19:05:26.14
cm9lqdz6300e7d5abd2pso1a5	per month	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9l8c39m00dgd5abggs0nsda	t	2025-04-17 19:06:02.955	2025-04-17 19:06:31.651
cm9lqdl4b00e5d5ab8k943api	per month or for 2 month	\N	\N	cm9l6dk1u00ckd5aby5ydgsy0	student	cm9l8c39m00dgd5abggs0nsda	t	2025-04-17 19:05:44.747	2025-04-17 19:08:31.464
cm9lqiop500e9d5ab7c6dalnm	ma'am what is the period of application ,when is it i should come for the internship?	\N	\N	cm9l6dk1u00ckd5aby5ydgsy0	student	cm9l8c39m00dgd5abggs0nsda	t	2025-04-17 19:09:42.666	2025-04-17 19:11:04.013
cm9lqjwdj00ebd5aby50xcxot	May and June	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9l8c39m00dgd5abggs0nsda	t	2025-04-17 19:10:39.272	2025-04-17 19:12:13.674
cm9lql9hq00edd5abciczhr25	ok ma'm	\N	\N	cm9l6dk1u00ckd5aby5ydgsy0	student	cm9l8c39m00dgd5abggs0nsda	t	2025-04-17 19:11:42.926	2025-04-17 19:12:33.993
cm9lqnkel00efd5abttf9w7eh	my end sem exam for 3rd year will be over by 17. i will be available from 18 may	\N	\N	cm9l6dk1u00ckd5aby5ydgsy0	student	cm9l8c39m00dgd5abggs0nsda	t	2025-04-17 19:13:30.381	2025-04-18 06:52:30.362
cm9mfmug100ewd5ab0fskw9m2	can u put ur profile pic here	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9l8c39m00dgd5abggs0nsda	t	2025-04-18 06:52:47.137	2025-04-18 08:05:31.417
cm9mia20z00f2d5ab9i7o4p1i	Yes maÔÇÖam I have put the profile pic here	\N	\N	cm9l6dk1u00ckd5aby5ydgsy0	student	cm9l8c39m00dgd5abggs0nsda	t	2025-04-18 08:06:49.283	2025-04-19 11:26:13.663
cm9o758kw000bxgyttlxj6578	Hi	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm7n6r65a001ad9lotofcmo4o	f	2025-04-19 12:30:41.072	2025-04-19 12:30:41.072
cm9pitua3000lxgytdial8faw	Hello ..I can offer internship if you can support your lodging and boarding charges during internship.	\N	\N	cm7h6q8g3001sso89u7c7ua99	professor	cm8y14foz0024qkvptjdc5rqj	f	2025-04-20 10:45:30.892	2025-04-20 10:45:30.892
cm9pinfm7000hxgytf15077bh	Hello	\N	\N	cm7h6q8g3001sso89u7c7ua99	professor	cm9pin5n5000fxgyt0ig1wwfx	t	2025-04-20 10:40:31.951	2025-04-20 10:47:33.919
cm9pipvia000jxgytf5qouw91	We can offer you internship for this summer if you can support yourself for laodigng and boarding	\N	\N	cm7h6q8g3001sso89u7c7ua99	professor	cm9pin5n5000fxgyt0ig1wwfx	t	2025-04-20 10:42:25.858	2025-04-20 10:47:33.919
cm9pizfx2000nxgytmm2anjo0	Sir, can I get the accommodation in campus hostel. I'm willing to pay the fees.	\N	\N	cm9cyvogi0077d5ab6yr4e106	student	cm9pin5n5000fxgyt0ig1wwfx	f	2025-04-20 10:49:52.214	2025-04-20 10:49:52.214
cm9ru7v780003cg8iarol9e5n	is there any notification regarding  confirmation of hostel from institute ?	\N	\N	cm8wde7500018qkvphzfy1u1c	student	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-22 01:39:53.396	2025-04-22 06:01:27.941
cm9s5eg62000dcg8isfwrzxws	mam, the thing is I am really looking forward to this internship, and right now i have one industry based internship in blr , so i have kept it on a hold for a while till i get your response. let me know. just so you know, my first priority is to get internship under your expertise.	\N	\N	cm8wde7500018qkvphzfy1u1c	student	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-22 06:52:56.282	2025-04-22 07:12:39.527
cm9s4qbpp000bcg8iz7vhd7ug	Is there any update mam?	\N	\N	cm9bgi9km0011d5abtwvlfjy8	student	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-22 06:34:10.763	2025-04-22 07:12:41.738
cm9sm1djj0004adsa99vyuv89	???	\N	\N	cm8wde7500018qkvphzfy1u1c	student	cm9cdbv2w001pd5abc0c5y8oc	t	2025-04-22 14:38:39.823	2025-04-23 10:58:42.188
cma41hyos000bs0e7uo6cv2ru	Ur internship is confirmed from my side...I will message when I get confirmation for hostel	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cm9ccqtrw0017d5ab04mfcwiz	t	2025-04-30 14:36:55.9	2025-05-05 13:30:28.397
cmadz3tlo002fs0e76tq5pfts	Completed the Signup and made the profile	\N	\N	cmadyb5tq001xs0e7yluijk27	student	cmadz11m8002bs0e7zw28znuc	t	2025-05-07 13:27:38.653	2025-05-07 19:07:34.279
cmadz2fvy002ds0e715osm9ff	Hi Mam I am Chandra sekhar	\N	\N	cmadyb5tq001xs0e7yluijk27	student	cmadz11m8002bs0e7zw28znuc	t	2025-05-07 13:26:34.222	2025-05-07 19:07:34.279
cmaeb97xm002vs0e7cglcdc82	Hi	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cmadz11m8002bs0e7zw28znuc	t	2025-05-07 19:07:45.898	2025-05-08 06:21:49.898
cmaf037ii003as0e7iwzui8ux	Mam, I wanted to kindly check if there have been any internship opportunity.	\N	\N	cmadyb5tq001xs0e7yluijk27	student	cmadz11m8002bs0e7zw28znuc	t	2025-05-08 06:42:55.818	2025-05-08 07:05:24.611
cmaf0wyei003ms0e7nqgjubvp	yea if u can support urself finncially	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cmadz11m8002bs0e7zw28znuc	t	2025-05-08 07:06:03.691	2025-05-08 07:24:44.484
cmaf182gd003os0e70l75if3r	Yes mam, If the charges were reasonable	\N	\N	cmadyb5tq001xs0e7yluijk27	student	cmadz11m8002bs0e7zw28znuc	t	2025-05-08 07:14:42.157	2025-05-08 07:26:55.511
cmaf29lxc003us0e7ni1xqxg0	Yes Mam I can support me financially	\N	\N	cmadyb5tq001xs0e7yluijk27	student	cmadz11m8002bs0e7zw28znuc	t	2025-05-08 07:43:53.664	2025-05-08 07:48:06.522
cmaf1lrag003qs0e7vg7tqo59	yeah Insitute ke charges 200 per day hostel and 130 food	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cmadz11m8002bs0e7zw28znuc	t	2025-05-08 07:25:20.872	2025-05-08 07:48:16.808
cmaf1m7ic003ss0e771c94a60	400 per day leke chalo	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cmadz11m8002bs0e7zw28znuc	t	2025-05-08 07:25:41.892	2025-05-08 07:48:16.808
cmaf2di2m003xs0e7bpieobyq	ok	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cmadz11m8002bs0e7zw28znuc	t	2025-05-08 07:46:55.294	2025-05-08 07:48:16.808
cmaf2f5x3003zs0e7d9gut8oz	let me see	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cmadz11m8002bs0e7zw28znuc	t	2025-05-08 07:48:12.855	2025-05-08 07:48:16.808
cmaf2fcz80041s0e7utgd9jwr	wil get back to u	\N	\N	cm7bnt2gb000cci0ufm0bc3ji	professor	cmadz11m8002bs0e7zw28znuc	t	2025-05-08 07:48:22.004	2025-05-08 07:48:34.53
\.


--
-- Data for Name: Notification; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."Notification" (id, type, content, "isRead", "createdAt", "studentId", "professorId", "businessId", "blogId", "webinarId", "discussionId", "projectId", "patentId", "professorTagId", "redirectionLink") FROM stdin;
cm68845gi0054cc8fl54654fg	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.163	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5pdi5pc004otuofdtse83cq	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:37:38.401	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm68845d4003ycc8f1lpwgf4b	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.04	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845f8004gcc8fv99ct0wm	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.117	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845em0046cc8f4gcrfqwy	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.093	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845fm004mcc8f7201ykx0	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.131	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845fv004qcc8fnca02gfh	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.139	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845fz004scc8fsosvounp	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.143	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845gc0050cc8ft5x50962	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.157	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845e30042cc8fa29iog6c	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.075	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845e80044cc8f7qaudrkb	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.08	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845er0048cc8f66d7u43c	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.099	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exueny001bj9dn7iyqm673	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.607	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exuenl0015j9dnjtact4y4	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.594	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exueo9001fj9dnr9sum0cx	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.617	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exueoq001rj9dnfwdroxx3	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.634	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5pdi5nr004etuof6zjncba2	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:37:38.341	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pdi5o6004ituof0y286ocj	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:37:38.359	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm6exueon001pj9dnsqbqjxgf	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.631	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5pdi5p3004ktuof3lzy0asz	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:37:38.392	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pdi5py004wtuofrd652cay	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:37:38.423	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm6exueis0005j9dn2g2swofl	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.421	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5pdi5qg0054tuofblm3k93d	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:37:38.441	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pdkrcy0059tuof3mqxjmru	PROJECT_APPLICATION	New application received for your project	t	2025-01-09 13:39:39.779	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm6exuejl000nj9dnhwp1hcf6	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.45	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exuej9000dj9dnm693iooi	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.438	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5pdi5ph004qtuofn0niswey	PROJECT_APPLICATION	New Student Proposal!	t	2025-01-09 13:37:38.406	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm6exuemt000tj9dn13xzd15c	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.566	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5pdi5pt004utuofwi78x1pu	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:37:38.417	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pdi5p9004mtuofyrqjylf2	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:37:38.397	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pdi5pp004stuofg5itwiti	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:37:38.413	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pdi5q90050tuofb6ael6lr	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:37:38.434	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pdi5q6004ytuofeu2d65p9	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:37:38.43	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pdi5qd0052tuofrai36f85	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:37:38.438	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm6exuen5000xj9dn5jlfre2e	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.578	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exuenc000zj9dn0muxyy0i	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.584	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exuenr0017j9dn3uozi5of	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.6	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exueod001jj9dnjfwydbcm	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.621	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exuej30009j9dnbeqwyz7m	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.431	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exuej5000bj9dnhimxqyrf	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.433	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exuejc000fj9dnddsv3rbh	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.44	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exvmvm001xj9dnx5hh3ugs	PROJECT_APPLICATION	New application received for your project	f	2025-01-27 11:02:13.907	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60v1pi200hkvhshtn7vj0wi	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-17 14:34:11.931	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60vbuvf00hqvhshuzi857n8	PROJECT_APPLICATION	Congratulations! You have been selected for the project go to ongoing projects	f	2025-01-17 14:42:05.451	\N	\N	\N	\N	\N	\N	\N	\N	\N	business-profile/cm60dkcho006tvhshvl5itk04
cm60v4teg00hovhsh4pbuwa43	PROJECT_APPLICATION	New application received for your project	f	2025-01-17 14:36:36.953	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5pi5ord006stuofdzlk9cu2	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 15:47:54.649	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pi5or3006mtuofakzso58o	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 15:47:54.639	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pi5or6006otuofgyjsha6e	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 15:47:54.643	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pi5oq5006ituofuomew1cr	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 15:47:54.605	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pi5oqs006ktuofxfex7r25	PROJECT_APPLICATION	New Student Proposal!	t	2025-01-09 15:47:54.611	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pi5ori006utuofjevtx5ur	PROJECT_APPLICATION	New Student Proposal!	t	2025-01-09 15:47:54.655	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pi5oro006ytuofzhfwn54h	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 15:47:54.66	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pi5or9006qtuofezlzusjc	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 15:47:54.646	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pi5orl006wtuofj9bxdhpq	PROJECT_APPLICATION	New Student Proposal!	t	2025-01-09 15:47:54.658	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pi5ors0070tuofq4sq0nmk	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 15:47:54.665	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pi5os20074tuofls8eevb1	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 15:47:54.674	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pi5orz0072tuofcg5d6v0i	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 15:47:54.671	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pe139g006ctuofkjobyut8	PROJECT_APPLICATION	New application received for your project	t	2025-01-09 13:52:21.7	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pdzx6t005rtuofhglbfny9	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:51:27.174	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pdzx5w005ltuofnb70cd34	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:51:27.14	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pdzx60005ntuofktu1w5lz	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:51:27.144	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm6889dyf006fcc8f365ovpiw	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.456	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889dyz006lcc8fyd1yuj15	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.475	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zi77sw0045vhsh9lye1hwk	PROJECT_APPLICATION	New application received for your project	t	2025-01-16 15:46:47.725	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889dzf006tcc8f5d8ajir6	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.492	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889e020075cc8ftu8g0hax	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.514	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60twoqu00gkvhshgu0vgev1	PROJECT_APPLICATION	New application received for your project	t	2025-01-17 14:02:18.054	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65o60029ppmyavstmpcu	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.87	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm7mxvhas000ld9loodxpc9vf	WEBINAR_STATUS	New webinar : holi talk	f	2025-02-27 06:03:58.421	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7bpo1y9001bci0u1sm9bf4o	PROJECT_APPLICATION	New application received for your project	t	2025-02-19 09:28:47.071	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm945l4nt0078qkvpbf3uqn7r	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:51:39.737	cm8y2m96j0027qkvplbl63jlf	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm8iywld9003k86v8owrnnpyy	WEBINAR_STATUS	New webinar : Climate change 	f	2025-03-21 16:01:27.598	cm7buwrcr001rci0u6t0vdses	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm5zi5vmv0040vhsh34xxkjyb	PROJECT_APPLICATION	New application received for your project	t	2025-01-16 15:45:45.319	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm945l4o0007aqkvpniochz1g	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:51:39.744	cm8r0njis000xqkvph7uvdoul	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm7mxvhaz000nd9losdz5ayfp	WEBINAR_STATUS	New webinar : holi talk	f	2025-02-27 06:03:58.427	cm7buwrcr001rci0u6t0vdses	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7mxvhbw000rd9lob87vaw8g	WEBINAR_STATUS	New webinar : holi talk	f	2025-02-27 06:03:58.461	cm7h7gyrt002pso890fkrwepp	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm60bclwv005evhshglr9q4iw	PROJECT_APPLICATION	New application received for your project	f	2025-01-17 05:22:48.174	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zi105f003vvhshf90kmkoi	PROJECT_APPLICATION	New Collaboration Opportunity!\n      Professor Sarita Azad from IIT Mandi	t	2025-01-16 15:41:57.891	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8oy002mvhshugi8p6dm	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.834	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8mf001svhsh0bzuls50	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.743	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm7mxvhc4000td9lobq4nn3vp	WEBINAR_STATUS	New webinar : holi talk	f	2025-02-27 06:03:58.469	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7mxvhcb000vd9low60n8zas	WEBINAR_STATUS	New webinar : holi talk	f	2025-02-27 06:03:58.475	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	\N	\N	\N	/webinars
cm8iywld4003i86v8dl8zdidx	WEBINAR_STATUS	New webinar : Climate change 	t	2025-03-21 16:01:27.593	cm8ilujfa001586v8yi68ke17	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7fv49sg0007so89m8addfxn	WEBINAR_STATUS	New webinar : Climate change in Himalayas	f	2025-02-22 07:12:26.512	cm7buwrcr001rci0u6t0vdses	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7fv49sp000bso89ingcvdia	WEBINAR_STATUS	New webinar : Climate change in Himalayas	f	2025-02-22 07:12:26.521	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7bpoy3e001eci0uryqi05m1	PROJECT_APPLICATION	Congratulations you are one step ahead!\n      Your application for project is now under review.\n      We will notify you of any updates.	t	2025-02-19 09:29:28.73	\N	\N	\N	\N	\N	\N	\N	\N	\N	/student-profile/cm7bpm4qo0016ci0utxofoik7
cm7mxvhan000jd9loz2ync4f2	WEBINAR_STATUS	New webinar : holi talk	f	2025-02-27 06:03:58.415	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7fv49rl0003so893gwl0s6l	WEBINAR_STATUS	New webinar : Climate change in Himalayas	f	2025-02-22 07:12:26.481	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm9cenkgy004nd5ab3bx69qhq	PROJECT_APPLICATION	New Student Proposal!	t	2025-04-11 06:27:39.49	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	cm9cenkgc004jd5abbsi7nnhe	\N	\N	/projects/student
cm9cenkgt004ld5absdv9uz1j	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-11 06:27:39.485	\N	cm99u7rb800c4qkvpqgrj7f1y	\N	\N	\N	\N	cm9cenkgc004jd5abbsi7nnhe	\N	\N	/projects/student
cm9cenkhs004rd5absyml3uwn	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-11 06:27:39.52	\N	cm95lmu61009fqkvpe8b582g5	\N	\N	\N	\N	cm9cenkgc004jd5abbsi7nnhe	\N	\N	/projects/student
cm9cenkhu004td5abgaahbxjf	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-11 06:27:39.523	\N	cm99k8l2x00a7qkvp71r2c6f8	\N	\N	\N	\N	cm9cenkgc004jd5abbsi7nnhe	\N	\N	/projects/student
cm9cenkhw004vd5abplbryoe2	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-11 06:27:39.525	\N	cm8g567pv000d86v8l7assu9z	\N	\N	\N	\N	cm9cenkgc004jd5abbsi7nnhe	\N	\N	/projects/student
cm945l4o4007cqkvpqby3hxo7	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:51:39.748	cm7buwrcr001rci0u6t0vdses	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm945l4od007gqkvpis60la85	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:51:39.758	cm8siry7c0014qkvp5lpknqs4	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm945l4oh007iqkvpxaj0r05t	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:51:39.761	cm8e26tbz005id9loq3ev72ab	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm9cenki1004xd5abekbecige	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-11 06:27:39.529	\N	\N	\N	\N	\N	\N	cm9cenkgc004jd5abbsi7nnhe	\N	\N	/projects/student
cm5zew8pa002wvhshganmnupf	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.847	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8p0002ovhshkbbyyx8u	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.836	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8ok002cvhshjjfl78wn	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.82	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8o30022vhsht0636w20	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.803	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8os002ivhsh4k3uy6cs	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.829	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8oc0026vhshof8wnmx4	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.813	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4ttl0091cc8f8fwz3nwt	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.106	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4ts4008pcc8f4urcpt9w	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.053	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4tto0093cc8fl2z3hwu4	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.109	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4trx008ncc8fjnkakdq2	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.043	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4ttv0095cc8fon4jkdwf	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.115	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4tsg008vcc8fauyqim31	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.065	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4tuc009bcc8fg7ci0y4g	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.133	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4tsa008rcc8fw1k8eohb	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.059	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4tse008tcc8f2ywc9nv9	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.062	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4ttc008xcc8fp8exbod2	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.096	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4twc00a7cc8fdz30qeet	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.204	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4tup009fcc8fftdn5ydn	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.145	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4tuv009hcc8f9q0jayvj	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.151	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4tv8009pcc8fl7g3ricj	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.164	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60bpn03005qvhsh8sfrkjo0	PROJECT_APPLICATION	New application received for your project	t	2025-01-17 05:32:56.115	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm8iywleb003s86v8fugbhaz0	WEBINAR_STATUS	New webinar : Climate change 	t	2025-03-21 16:01:27.635	cm8hq3hta000j86v8pfx6miy3	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7bxys3n0026ci0uu69e3zti	PROJECT_APPLICATION	New application received for your project	f	2025-02-19 13:21:04.449	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm8iywleg003w86v8mz6nblr1	WEBINAR_STATUS	New webinar : Climate change 	t	2025-03-21 16:01:27.641	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7fv49s90005so89ko1wun3u	WEBINAR_STATUS	New webinar : Climate change in Himalayas	f	2025-02-22 07:12:26.491	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm8iywle5003o86v8ctwvpipp	WEBINAR_STATUS	New webinar : Climate change 	f	2025-03-21 16:01:27.629	cm7h7gyrt002pso890fkrwepp	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm8iywle7003q86v8w03vbfhk	WEBINAR_STATUS	New webinar : Climate change 	f	2025-03-21 16:01:27.631	cm8e26tbz005id9loq3ev72ab	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm8iywlee003u86v8bpekzxks	WEBINAR_STATUS	New webinar : Climate change 	f	2025-03-21 16:01:27.638	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	\N	\N	\N	\N	\N	/webinars
cm8iywlek003y86v8xp2hndrp	WEBINAR_STATUS	New webinar : Climate change 	f	2025-03-21 16:01:27.645	\N	cm8g567pv000d86v8l7assu9z	\N	\N	\N	\N	\N	\N	\N	/webinars
cm9cenkhl004pd5abh2x38e40	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-11 06:27:39.513	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	\N	\N	cm9cenkgc004jd5abbsi7nnhe	\N	\N	/projects/student
cm9l74g4p00cvd5abtudyof5l	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-17 10:06:45.652	\N	cm95lmu61009fqkvpe8b582g5	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm945qk3f008cqkvpk62n8iun	PROJECT_APPLICATION	New application received for your project	t	2025-04-05 11:55:53.019	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm945l4pd007mqkvpl2armmc6	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:51:39.794	cm8wde7500018qkvphzfy1u1c	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm945l4pj007qqkvp91vqfmzj	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:51:39.8	cm8y0x7sd0020qkvp1qmjdekn	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm9l74g5e00czd5abmhpylopq	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-17 10:06:45.699	\N	cm8g567pv000d86v8l7assu9z	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm7mxvhbn000pd9lo1qbwbybi	WEBINAR_STATUS	New webinar : holi talk	f	2025-02-27 06:03:58.451	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7fv49si0009so89kzc75m09	WEBINAR_STATUS	New webinar : Climate change in Himalayas	f	2025-02-22 07:12:26.515	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm8iywldu003m86v8ygy6bsgz	WEBINAR_STATUS	New webinar : Climate change 	f	2025-03-21 16:01:27.603	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm945l4ps007uqkvpefnvkw9b	PROJECT_APPLICATION	New phd position Opportunity!	t	2025-04-05 11:51:39.808	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60dtx490087vhsh6nvo5cxx	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.081	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx14006zvhshg73xnk30	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:14.968	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx2i007bvhsh89jue3fk	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.018	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx2p007fvhsh5lvafr9c	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.025	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx3f007rvhshv185hx2u	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.052	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx3x0081vhshctb6qleo	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.069	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx4b0089vhsh5hix2uxe	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.084	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx53008jvhshza65xexb	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.111	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx1s0071vhshzjwnv3d6	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:14.993	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx31007jvhshie7qmzm9	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.037	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx2l007dvhsh6bo4inf3	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.021	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx3d007pvhshm8jdnpwa	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.049	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60q0fpj00d3vhsh5f4yxphj	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-17 12:13:14.502	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60q0frj00ddvhshj2yvp5sy	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-17 12:13:14.575	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60uegh900gvvhshmt1ql0tb	PROJECT_APPLICATION	Project "null" has been marked as completed.	f	2025-01-17 14:16:07.149	\N	\N	\N	\N	\N	\N	\N	\N	\N	professor-profile/cm3whl6y3000ck2bgbqb1ta1p
cm60tttuf00g5vhshj6gsq5p3	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-17 14:00:04.695	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60ttu0p00gbvhshz8asv2qp	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-17 14:00:04.921	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60tttyj00g9vhshlaqfs9s6	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-17 14:00:04.842	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60v1ph800havhshosrd44vq	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-17 14:34:11.901	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60v1phm00hevhshzh0kgzqt	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-17 14:34:11.914	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60vbz5000hsvhsh968l1g0u	PROJECT_APPLICATION	Project "null" has been marked as completed.	f	2025-01-17 14:42:10.981	\N	\N	\N	\N	\N	\N	\N	\N	\N	professor-profile/cm4cd0elk0026ogcjttt1a4u9
cm60q0fpp00d5vhsh5d7abs6c	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	t	2025-01-17 12:13:14.51	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60v1phz00hivhshxjoby7au	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-17 14:34:11.927	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm7n75ape001ed9lo950jgi65	WEBINAR_STATUS	New webinar : ss	f	2025-02-27 10:23:32.976	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7byb8q8002ici0uaqm5suu3	PROJECT_APPLICATION	New Collaboration Opportunity!\n      Professor Amit pandey from IIT Madras	f	2025-02-19 13:30:45.872	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60qnlkn00drvhshx25i2ara	PROJECT_APPLICATION	Congratulations! You have been selected for the project go to ongoing projects	f	2025-01-17 12:31:15.191	\N	\N	\N	\N	\N	\N	\N	\N	\N	business-profile/cm60dkcho006tvhshvl5itk04
cm60qnrvu00dtvhshn0pg0twi	PROJECT_APPLICATION	Project "null" has been marked as completed.	f	2025-01-17 12:31:23.37	\N	\N	\N	\N	\N	\N	\N	\N	\N	professor-profile/cm4cd0elk0026ogcjttt1a4u9
cm60qil6800djvhshlufnbskx	PROJECT_APPLICATION	New application received for your project	t	2025-01-17 12:27:21.38	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60q0fqp00d9vhshck68noq4	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-17 12:13:14.545	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60q0fpv00d7vhshebuunvtg	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-17 12:13:14.516	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60q0fre00dbvhshuoro1h79	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-17 12:13:14.571	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm945vqrq008iqkvp49ms8za0	PROJECT_APPLICATION	Congratulation! Student has considered your response	t	2025-04-05 11:59:54.95	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	cm7eo331z003kci0uome0aeko	\N	\N	professor-profile/cm7bnt2gb000cci0ufm0bc3ji
cm7n75ar3001md9lo36y36441	WEBINAR_STATUS	New webinar : ss	f	2025-02-27 10:23:33.039	cm7h7gyrt002pso890fkrwepp	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7n75ar9001od9lowpxso5qf	WEBINAR_STATUS	New webinar : ss	f	2025-02-27 10:23:33.045	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7n75are001qd9loms5y1gsq	WEBINAR_STATUS	New webinar : ss	f	2025-02-27 10:23:33.05	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7n75apo001gd9lopri9l7dg	WEBINAR_STATUS	New webinar : ss	f	2025-02-27 10:23:32.988	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm8o3t06z000kqkvpn4m681px	PROJECT_APPLICATION	New Student Proposal!	f	2025-03-25 06:17:29.145	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	\N	\N	cm8o3t054000iqkvp8ct19zqx	\N	\N	/projects/student
cm8o3t077000mqkvp17si6s7v	PROJECT_APPLICATION	New Student Proposal!	t	2025-03-25 06:17:29.155	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	cm8o3t054000iqkvp8ct19zqx	\N	\N	/projects/student
cm945vqsg008kqkvps6uxjb58	PROJECT_APPLICATION	Update regarding project "Data analysis for any real-time application.":\n        Another participant has been selected for this project.\n        Thank you for your interest.	f	2025-04-05 11:59:54.977	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	\N	\N	cm7eo331z003kci0uome0aeko	\N	\N	/professor-profile/cm7h6q8g3001sso89u7c7ua99
cm945l4ph007oqkvpn5mme067	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:51:39.797	cm8xzj0v5001oqkvp8xq71nst	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm945l4px007wqkvpxx073z8e	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:51:39.813	cm7h7gyrt002pso890fkrwepp	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm945l4qh0086qkvpzrjpj4pd	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:51:39.834	cm91modb9003mqkvpqdw730kg	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60sla8v00emvhshtjgsezh1	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 13:25:26.416	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60sla9500eovhsh1e2yuw43	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 13:25:26.442	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60sla9a00eqvhshp1rv4t3j	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 13:25:26.447	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60sn2t000flvhshqq0cazfe	PROJECT_APPLICATION	New application received for your project	f	2025-01-17 13:26:50.1	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60sla9i00euvhshw7lflkn7	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 13:25:26.454	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60sla9l00ewvhsh1c15sdce	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 13:25:26.457	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60sla9w00f0vhshjbnwygkx	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 13:25:26.469	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60slaa600f4vhshgtco55bf	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 13:25:26.478	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60sla9z00f2vhsh6ln6f612	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 13:25:26.471	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60sla9f00esvhshuo21ue97	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 13:25:26.451	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60sla9q00eyvhshpnflppaj	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 13:25:26.462	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60slaa900f6vhshcpx2gngm	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 13:25:26.482	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60slaah00fcvhshljq1dnjn	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 13:25:26.489	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60slaae00favhshr96p3yph	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 13:25:26.486	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60slaan00fevhsh9ri6sabn	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 13:25:26.495	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60dtx2s007hvhsh5g52aofb	PROJECT_APPLICATION	New Internship Opportunity!	t	2025-01-17 06:32:15.028	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dvr3w008nvhsh383xi91m	PROJECT_APPLICATION	New application received for your project	t	2025-01-17 06:33:40.604	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm945l4o6007eqkvp1u1wa9xf	PROJECT_APPLICATION	New phd position Opportunity!	t	2025-04-05 11:51:39.751	cm8hq3hta000j86v8pfx6miy3	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm945l4pp007sqkvptyytugpb	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:51:39.805	cm8y11d6n0022qkvpgc5li7vq	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60v1phu00hgvhsho26hzgc2	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-17 14:34:11.922	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm7c6n7pu002tci0uumov6gjg	PROJECT_APPLICATION	New Student Proposal!	t	2025-02-19 17:24:01.36	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	cm7c6n7nw002rci0uymzv0z8p	\N	\N	/projects/student
cm7n75aqi001id9loes6k4vat	WEBINAR_STATUS	New webinar : ss	f	2025-02-27 10:23:33.018	cm7buwrcr001rci0u6t0vdses	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7n77fki0020d9loldffran8	WEBINAR_STATUS	New webinar : ss	f	2025-02-27 10:25:12.595	cm7h7gyrt002pso890fkrwepp	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7n77fko0022d9lolh5w2viq	WEBINAR_STATUS	New webinar : ss	f	2025-02-27 10:25:12.601	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7n77fku0024d9lonwyopyno	WEBINAR_STATUS	New webinar : ss	f	2025-02-27 10:25:12.607	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7gaaya4000uso897xcmy51q	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-22 14:17:32.428	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm7gaayab000wso8940o2077l	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-22 14:17:32.436	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm8o3t07s000oqkvputjnr3ss	PROJECT_APPLICATION	New Student Proposal!	f	2025-03-25 06:17:29.176	\N	cm8g567pv000d86v8l7assu9z	\N	\N	\N	\N	cm8o3t054000iqkvp8ct19zqx	\N	\N	/projects/student
cm945l4pz007yqkvp16yrrdez	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:51:39.816	cm943jk4v005mqkvpishix2za	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm945l4q50080qkvpq2p1hq4x	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:51:39.822	cm8y560rg002cqkvpcl096t4j	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm945l4qb0082qkvp2iuibu8o	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:51:39.827	cm8y8wp3r002uqkvp4bdcykta	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm945l4qd0084qkvpl595ritk	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:51:39.83	cm8ykh11u003aqkvpxkle43wm	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm945l4p6007kqkvpdrdv0i5p	PROJECT_APPLICATION	New phd position Opportunity!	t	2025-04-05 11:51:39.786	cm8ilujfa001586v8yi68ke17	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm8o3t082000qqkvp832tzk9q	PROJECT_APPLICATION	New Student Proposal!	f	2025-03-25 06:17:29.186	\N	\N	\N	\N	\N	\N	cm8o3t054000iqkvp8ct19zqx	\N	\N	/projects/student
cm9l8a3e700d7d5abrxw3cyrs	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-17 10:39:08.719	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	cm9l8a3df00d3d5ab4jj9otbn	\N	\N	/projects/student
cm9l8a3ee00d9d5ab5blup7e5	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-17 10:39:08.726	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	\N	\N	cm9l8a3df00d3d5ab4jj9otbn	\N	\N	/projects/student
cm9l8a3eh00dbd5abuik9hi44	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-17 10:39:08.73	\N	cm95lmu61009fqkvpe8b582g5	\N	\N	\N	\N	cm9l8a3df00d3d5ab4jj9otbn	\N	\N	/projects/student
cm9l8a3en00ddd5ab25rhi4a6	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-17 10:39:08.736	\N	cm99k8l2x00a7qkvp71r2c6f8	\N	\N	\N	\N	cm9l8a3df00d3d5ab4jj9otbn	\N	\N	/projects/student
cm9l8a3ew00dfd5abcobqogje	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-17 10:39:08.744	\N	cm8g567pv000d86v8l7assu9z	\N	\N	\N	\N	cm9l8a3df00d3d5ab4jj9otbn	\N	\N	/projects/student
cm9l8a3e200d5d5abxna2qjth	PROJECT_APPLICATION	New Student Proposal!	t	2025-04-17 10:39:08.714	\N	cm99u7rb800c4qkvpqgrj7f1y	\N	\N	\N	\N	cm9l8a3df00d3d5ab4jj9otbn	\N	\N	/projects/student
cm7n75aqq001kd9losgxz4i3z	WEBINAR_STATUS	New webinar : ss	f	2025-02-27 10:23:33.027	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm945rp3j008fqkvp1vq74jd6	PROJECT_APPLICATION	Congratulations you are one step ahead!\n      Your application for project Climate change in Himalayas  is now under review.\n      We will notify you of any updates.	t	2025-04-05 11:56:46.159	\N	\N	\N	\N	\N	\N	\N	\N	\N	/student-profile/cm7enqzeu003fci0u4wc8hxpe
cm94601e0008nqkvpazj9htbb	PROJECT_APPLICATION	Congratulations! You have been selected for the project "Climate change in Himalayas " go to ongoing projects	t	2025-04-05 12:03:15.322	\N	\N	\N	\N	\N	\N	\N	\N	\N	student-profile/cm7enqzeu003fci0u4wc8hxpe
cm7eo333w003mci0u7gedm67l	PROJECT_APPLICATION	New Student Proposal!	t	2025-02-21 11:07:47.707	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	cm7eo331z003kci0uome0aeko	\N	\N	/projects/student
cm7gaayb80010so89uqovtxhx	PROJECT_APPLICATION	New phd position Opportunity!	t	2025-02-22 14:17:32.469	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60ttu3e00gfvhshd31vp91w	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-17 14:00:05.019	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm7gaayb4000yso89iyxqwkah	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-22 14:17:32.464	cm7buwrcr001rci0u6t0vdses	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6548g5h0009cc8fpf907sec	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.653	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm60ddv5d0066vhshgh32k9rk	PROJECT_APPLICATION	New Student Proposal!	t	2025-01-17 06:19:46.034	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60ddv5j0068vhsh1ucxvwp7	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 06:19:46.039	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60ddv530064vhshylkld6s6	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 06:19:46.007	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm6548g510007cc8fzf0zb7yb	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.638	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g64000bcc8f5gddp8yn	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.676	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm5zew8no001yvhshfnhr8ngt	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.789	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8om002evhshc05jgldn	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.822	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zfbzgh003ivhshpkfsy5g2	PROJECT_APPLICATION	Congratulations! You have been selected for the project go to ongoing projects	t	2025-01-16 14:26:31.362	\N	\N	\N	\N	\N	\N	\N	\N	\N	student-profile/cm4bhifae000z3vh5x9obrsdf
cm5zew8ne001uvhshll6exsm2	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.778	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8nk001wvhshsrlnmk2w	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.785	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8nr0020vhshc0w2h0a6	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.791	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zf7jc8003fvhsh5n6q9sye	PROJECT_APPLICATION	New application received for your project	t	2025-01-16 14:23:03.848	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zfdi0j003kvhsh4urfid3b	PROJECT_APPLICATION	Project "About the positions\n\nWe are seeking two enthusiastic and highly motivated candidates with a neuroscience, biology, biotechnology or biophysics background, who wish to apply our recently developed cutting-edge miniature two-photon microscopes to model-driven systems neuroscience studies. \n\nThe positions will be financed by IIT Mandi" has been marked as completed.	f	2025-01-16 14:27:42.068	\N	\N	\N	\N	\N	\N	\N	\N	\N	professor-profile/cm4cd0elk0026ogcjttt1a4u9
cm5zew8of0028vhshpvdariof	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.816	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8p2002qvhsh3adsewhc	PROJECT_APPLICATION	New phd position Opportunity!	t	2025-01-16 14:14:16.838	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8pq0038vhshfst87shf	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.862	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zfdi17003mvhshf8wgmrjf	PROJECT_APPLICATION	Project "About the positions\n\nWe are seeking two enthusiastic and highly motivated candidates with a neuroscience, biology, biotechnology or biophysics background, who wish to apply our recently developed cutting-edge miniature two-photon microscopes to model-driven systems neuroscience studies. \n\nThe positions will be financed by IIT Mandi" has been marked as completed.	f	2025-01-16 14:27:42.092	\N	\N	\N	\N	\N	\N	\N	\N	\N	student-profile/cm4bhifae000z3vh5x9obrsdf
cm5pdzx7c0061tuof0t2b8nmd	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:51:27.193	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pdzx7n0065tuofkejcu3ee	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:51:27.203	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pi5os90078tuof1wipewqo	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 15:47:54.682	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pid70g007ctuof0zab6vvg	PROJECT_APPLICATION	New application received for your project	t	2025-01-09 15:53:44.896	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pi5os50076tuof267gvdq6	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 15:47:54.677	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60slaaq00fgvhsh54ikjnse	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 13:25:26.498	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60dtx3j007tvhsh7rhanhgp	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.055	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx440085vhsh2b20zhgo	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.076	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx4g008dvhshof2ktj4p	PROJECT_APPLICATION	New Internship Opportunity!	t	2025-01-17 06:32:15.088	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx400083vhsh0tmnyz3t	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.072	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx34007lvhsh1gkwyx6i	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.041	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx2a0077vhshwf72pi3i	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.01	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx37007nvhshym9ffmjg	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.043	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx3m007vvhshpnmynvk4	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.059	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx3s007xvhshws78jdo2	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.064	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx50008hvhshw1wusije	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.108	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx220073vhshpp0gg18i	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.002	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx250075vhshoalyue90	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.005	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx2f0079vhshhlu88xdd	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.016	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60ddv6j006qvhsh8sd7gynm	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 06:19:46.075	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60ddv46005yvhshi8x8ny6l	PROJECT_APPLICATION	New Student Proposal!	t	2025-01-17 06:19:45.99	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60ddv4e0060vhsh39uh369q	PROJECT_APPLICATION	New Student Proposal!	t	2025-01-17 06:19:45.999	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60ddv4i0062vhsh4fyd8bx2	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 06:19:46.002	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60ddv5q006cvhsh0fltk1w9	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 06:19:46.046	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60ddv60006gvhshik050982	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 06:19:46.056	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60ddv5u006evhshgujmcuiw	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 06:19:46.051	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm6548gad002hcc8fyqlx3i0x	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.83	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7n77fk9001wd9lo5po17nch	WEBINAR_STATUS	New webinar : ss	f	2025-02-27 10:25:12.586	cm7buwrcr001rci0u6t0vdses	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7n7djrn0029d9lohtq8ak1n	PROJECT_APPLICATION	New Student Proposal!	f	2025-02-27 10:29:57.971	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm7n7djrr002bd9lozsbhjou0	PROJECT_APPLICATION	New Student Proposal!	f	2025-02-27 10:29:57.976	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm7n7djrz002dd9loxz8ysrpj	PROJECT_APPLICATION	New Student Proposal!	f	2025-02-27 10:29:57.984	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm8we6pr3001fqkvptsfju7zv	PROJECT_APPLICATION	New Student Proposal!	t	2025-03-31 01:30:14.365	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	\N	\N	cm8we6ppc001dqkvpihqhfswb	\N	\N	/projects/student
cm946awcs008sqkvpcddgb346	PROJECT_APPLICATION	The student has decided not to proceed with your response for "Data analysis for any real-time application.".	f	2025-04-05 12:11:42.029	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	\N	\N	cm7eo331z003kci0uome0aeko	\N	\N	/professor-profile/cm7h6q8g3001sso89u7c7ua99
cm9cepeom0055d5abq5zmd3rg	PROJECT_APPLICATION	New application received for your project "Data Analytics ": Professor Sarita Azad from IIT Mandi, School of Mathematical and Statistical Sciences	t	2025-04-11 06:29:05.302	cm9bgi9km0011d5abtwvlfjy8	\N	\N	\N	\N	\N	cm9cenkgc004jd5abbsi7nnhe	\N	\N	/projects/student
cm9lm3b7600dkd5abm9bp3qwo	PROJECT_APPLICATION	New application received for your project "Applied Probability and Statistics": Professor Sarita Azad from IIT Mandi, School of Mathematical and Statistical Sciences	t	2025-04-17 17:05:46.862	cm9l6dk1u00ckd5aby5ydgsy0	\N	\N	\N	\N	\N	cm9l8a3df00d3d5ab4jj9otbn	\N	\N	/projects/student
cm7n77fkf001yd9lo69aeqgkr	WEBINAR_STATUS	New webinar : ss	f	2025-02-27 10:25:12.592	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7gair8b001gso89lzium086	PROJECT_APPLICATION	Congratulations you are one step ahead!\n      Your application for project is now under review.\n      We will notify you of any updates.	t	2025-02-22 14:23:36.54	\N	\N	\N	\N	\N	\N	\N	\N	\N	/student-profile/cm7enqzeu003fci0u4wc8hxpe
cm68819i8003rcc8f597laonu	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-22 18:12:09.44	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60slaac00f8vhshullc5cjl	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 13:25:26.484	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm68819hf003lcc8f309m5zum	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-22 18:12:09.409	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68819hv003ncc8fzwodd1n9	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	t	2025-01-22 18:12:09.427	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845fj004kcc8frybxn69o	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.127	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm7n77fjz001sd9loqask2rus	WEBINAR_STATUS	New webinar : ss	f	2025-02-27 10:25:12.576	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm8we6ps2001hqkvplpcnqimy	PROJECT_APPLICATION	New Student Proposal!	t	2025-03-31 01:30:14.402	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	cm8we6ppc001dqkvpihqhfswb	\N	\N	/projects/student
cm7n77fk6001ud9lohmdmouy8	WEBINAR_STATUS	New webinar : ss	f	2025-02-27 10:25:12.582	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7gah8i9001dso89magoj3nj	PROJECT_APPLICATION	New application received for your project	t	2025-02-22 14:22:25.618	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60tttwb00g7vhshkuc2tbbk	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	t	2025-01-17 14:00:04.763	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60uegib00gxvhshw719zmim	PROJECT_APPLICATION	Project "null" has been marked as completed.	t	2025-01-17 14:16:07.187	\N	\N	\N	\N	\N	\N	\N	\N	\N	business-profile/cm60dkcho006tvhshvl5itk04
cm60uecbh00gtvhshq3qe98m0	PROJECT_APPLICATION	Congratulations! You have been selected for the project go to ongoing projects	t	2025-01-17 14:16:01.758	\N	\N	\N	\N	\N	\N	\N	\N	\N	business-profile/cm60dkcho006tvhshvl5itk04
cm660nb7n002tcc8fhrht7kvp	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	t	2025-01-21 05:09:48.803	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm660nb7t002xcc8fmbke362z	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-21 05:09:48.809	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm660nb7d002rcc8f4n6w4dmz	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-21 05:09:48.791	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm660nb7r002vcc8fo9a3nv7v	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-21 05:09:48.807	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60v1phh00hcvhsh5i474hkt	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-17 14:34:11.909	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60vbz5600huvhsh8nzhxb4a	PROJECT_APPLICATION	Project "null" has been marked as completed.	f	2025-01-17 14:42:10.987	\N	\N	\N	\N	\N	\N	\N	\N	\N	business-profile/cm60dkcho006tvhshvl5itk04
cm7u4r2h50035d9lo9sv6zrj2	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-03-04 06:50:53.13	cm7buwrcr001rci0u6t0vdses	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm7u4r2iq0039d9lodaz7zjv4	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-03-04 06:50:53.186	cm7h7gyrt002pso890fkrwepp	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm7u4r2j9003bd9loxnwxxc08	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-03-04 06:50:53.205	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm7u4r2gj0033d9loljne0uhv	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-03-04 06:50:53.104	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm8we6psa001jqkvph2ivm0yb	PROJECT_APPLICATION	New Student Proposal!	f	2025-03-31 01:30:14.41	\N	cm8g567pv000d86v8l7assu9z	\N	\N	\N	\N	cm8we6ppc001dqkvpihqhfswb	\N	\N	/projects/student
cm94h6y7k0098qkvpo3i6anrf	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-05 17:16:33.585	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	\N	\N	cm94h6y6i0094qkvpij3y3h14	\N	\N	/projects/student
cm94h6y7e0096qkvp0wtvw8ek	PROJECT_APPLICATION	New Student Proposal!	t	2025-04-05 17:16:33.576	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	cm94h6y6i0094qkvpij3y3h14	\N	\N	/projects/student
cm9cflflt005md5abb273um6g	PROJECT_APPLICATION	Congratulation! Student has considered your response for the project "Data Analytics "	t	2025-04-11 06:53:59.489	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	cm9cenkgc004jd5abbsi7nnhe	\N	\N	/projects/professor
cm6548gah002jcc8fk697uh2l	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.833	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548gal002lcc8fi40de262	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.837	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm8we6psr001lqkvpezdcwfz4	PROJECT_APPLICATION	New Student Proposal!	f	2025-03-31 01:30:14.428	\N	\N	\N	\N	\N	\N	cm8we6ppc001dqkvpihqhfswb	\N	\N	/projects/student
cm9lm7z2q00dmd5abwu9y9c5v	PROJECT_APPLICATION	Congratulation! Student has considered your response for the project "Applied Probability and Statistics"	f	2025-04-17 17:09:24.415	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	cm9l8a3df00d3d5ab4jj9otbn	\N	\N	/projects/professor
cm7u4r2hd0037d9lo57jd29el	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-03-04 06:50:53.137	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm92eytxc004hqkvp0rh6mm7u	PROJECT_APPLICATION	New application received for your project	t	2025-04-04 06:38:43.198	\N	\N	\N	\N	\N	\N	cm7eo331z003kci0uome0aeko	\N	\N	/projects/student
cm60qnrw200dvvhsh55enkm15	PROJECT_APPLICATION	Project "null" has been marked as completed.	f	2025-01-17 12:31:23.379	\N	\N	\N	\N	\N	\N	\N	\N	\N	business-profile/cm60dkcho006tvhshvl5itk04
cm68845f1004ccc8f3iz7g95z	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.11	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845g1004ucc8f7qdurz5o	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.145	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845g4004wcc8fm5k9ftcq	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.148	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845gg0052cc8f5csl1fiu	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.16	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845gp0056cc8fknltdo02	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.169	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845dx0040cc8fwxc8wx1t	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.069	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845f4004ecc8fh91tqqek	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.113	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845ex004acc8ffhdijs59	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.105	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845fr004occ8fgmidvbmc	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.135	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845ga004ycc8fsrnsik7q	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.154	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cma6k5sor000ps0e7s3ve5lak	LIKE	New like on your blog "Climate change in Himalayas " by Shivam Jharwal	f	2025-05-02 08:54:53.305	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	\N	\N	\N	cm7g661nx000jso899lkj01he
cm7ood4fc002od9lorlsbchbp	DISCUSSION_VOTE	Someone upvoted your discussion "What is the best way to learn AI?".	f	2025-02-28 11:13:17.735	\N	\N	\N	\N	\N	\N	\N	\N	\N	/discussions/cm7g5wndm000gso89iirbpwk7
cma9i2chu001bs0e718hv3ejx	LIKE	New like on your blog "Climate change in Himalayas " by UJJWAL MISHRA	f	2025-05-04 10:19:31.648	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	\N	\N	\N	cm7g661nx000jso899lkj01he
cma9i3bq9001gs0e73io7z92m	DISCUSSION_VOTE	Someone upvoted your discussion "Ques".	f	2025-05-04 10:20:17.313	cma9hinxv0011s0e79yuc9lqf	\N	\N	\N	\N	cma9i203r0017s0e75e0g57kp	\N	\N	\N	/discussions/cma9i203r0017s0e75e0g57kp
cm7h6z0cy0024so89989yqv8n	PROJECT_APPLICATION	New internship Opportunity!	f	2025-02-23 05:32:02.578	cm7buwrcr001rci0u6t0vdses	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm7h6z0bd0020so89mqmbjzbn	PROJECT_APPLICATION	New internship Opportunity!	f	2025-02-23 05:32:02.519	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm92c0f20003uqkvpq12v4tja	PROJECT_APPLICATION	New application received for your project	t	2025-04-04 05:15:58.39	cm8wde7500018qkvphzfy1u1c	\N	\N	\N	\N	\N	cm8we6ppc001dqkvpihqhfswb	\N	\N	/projects/student
cm94h6y8b009aqkvpxcyr8nfh	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-05 17:16:33.593	\N	cm8g567pv000d86v8l7assu9z	\N	\N	\N	\N	cm94h6y6i0094qkvpij3y3h14	\N	\N	/projects/student
cm92p3n4q005bqkvps8b2x8pn	PROJECT_APPLICATION	New application received for your project	t	2025-04-04 11:22:23.831	cm8ilujfa001586v8yi68ke17	\N	\N	\N	\N	\N	cm8o3t054000iqkvp8ct19zqx	\N	\N	/projects/student
cm6889dxz0065cc8fkkulb1xq	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.439	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889dza006pcc8fquf9vaxn	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.486	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889dzs006zcc8fry2xpd71	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.504	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889e040077cc8ff9njnams	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.517	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889e060079cc8frvxwdbi9	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.519	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889dyl006hcc8fpviwzbbi	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.461	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889e08007bcc8f54g3nk2x	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.521	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889dy30069cc8fjdc4vnjs	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.443	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889dxm005zcc8fbj7wfpwp	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.427	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889dyr006jcc8fsfdfkw4z	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.467	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889dxh005vcc8fbf3w4vvb	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.421	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889dxj005xcc8f4vm8divh	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.423	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889dxs0061cc8fptyskelt	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.432	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845h8005gcc8fwpq2syxe	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.188	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845gw005acc8fv1p5grye	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.176	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845gs0058cc8fi7z7kkm3	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.172	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845hc005icc8f9cdnlwes	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.192	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm9cg7nt3005wd5abbg0tocak	PROJECT_APPLICATION	Congratulation! Student has considered your response for the project "Statistical Data Analysis"	t	2025-04-11 07:11:16.552	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	cm8o3t054000iqkvp8ct19zqx	\N	\N	/projects/professor
cm7u5c7gk003hd9lo6grgqhw3	PROJECT_APPLICATION	New application received for your project	t	2025-03-04 07:07:19.364	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm94h6y8t009cqkvpjm0eg9m1	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-05 17:16:33.629	\N	\N	\N	\N	\N	\N	cm94h6y6i0094qkvpij3y3h14	\N	\N	/projects/student
cm9cg7nty005yd5abz93mam09	PROJECT_APPLICATION	Update regarding project "Statistical Data Analysis":\n        Another participant has been selected for this project.\n        Thank you for your interest.	f	2025-04-11 07:11:16.583	\N	\N	\N	\N	\N	\N	cm8o3t054000iqkvp8ct19zqx	\N	\N	/projects/professor
cm7u5d4ky003kd9loccpf28hr	PROJECT_APPLICATION	Congratulations! You have been selected for the project go to ongoing projects	t	2025-03-04 07:08:02.29	\N	\N	\N	\N	\N	\N	\N	\N	\N	student-profile/cm7enqzeu003fci0u4wc8hxpe
cm7ga5vq8000oso89q8b20j8p	DISCUSSION_ANSWER	Your discussion "What is the best way to learn AI?" has received a new answer.	t	2025-02-22 14:13:35.838	\N	\N	\N	\N	\N	\N	\N	\N	\N	/discussions/cm7g5wndm000gso89iirbpwk7
cm6889dzl006vcc8fdu78l501	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.497	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889dzw0073cc8f7af32s4q	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.509	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889e0e007fcc8fi35j614t	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.526	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm99olvne00b3qkvpem1cwkk9	WEBINAR_STATUS	New webinar : climate change	t	2025-04-09 08:42:58.299	cm8wde7500018qkvphzfy1u1c	\N	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm6889dxd005tcc8fhed4gu5d	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.418	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm99olvn600b1qkvph9xccvzt	WEBINAR_STATUS	New webinar : climate change	t	2025-04-09 08:42:58.29	cm8ilujfa001586v8yi68ke17	\N	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm7h719nn002aso89jl0a396r	PROJECT_APPLICATION	New application received for your project	f	2025-02-23 05:33:47.939	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm7h6z0ce0022so89rwdkhigg	PROJECT_APPLICATION	New internship Opportunity!	f	2025-02-23 05:32:02.558	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm7u6h6w5003yd9loyfrc87u0	PROJECT_APPLICATION	New R&D Project Opportunity!	f	2025-03-04 07:39:11.526	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm6889dy10067cc8f82beq94n	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.441	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm99olvjk00anqkvpfj9dofnv	WEBINAR_STATUS	New webinar : climate change	f	2025-04-09 08:42:58.157	cm96vlh29009kqkvppassn8ds	\N	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm68845h3005ecc8fmup63xxx	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.184	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845hn005mcc8fo7lhkh0t	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.203	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm99olvjv00apqkvpsh69wr39	WEBINAR_STATUS	New webinar : climate change	f	2025-04-09 08:42:58.172	cm8y2m96j0027qkvplbl63jlf	\N	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm6aevjqg007xcc8fnmbivku8	PROJECT_APPLICATION	New R&D Project Opportunity!	f	2025-01-24 06:59:12.422	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm6aevjqr0081cc8frobeynid	PROJECT_APPLICATION	New R&D Project Opportunity!	f	2025-01-24 06:59:12.436	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm6aevjr30085cc8fk7mime92	PROJECT_APPLICATION	New R&D Project Opportunity!	f	2025-01-24 06:59:12.448	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm6aevjra0087cc8fkqvurrm4	PROJECT_APPLICATION	New R&D Project Opportunity!	f	2025-01-24 06:59:12.454	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm6aevjt6008bcc8fvl9ulkjz	PROJECT_APPLICATION	New R&D Project Opportunity!	f	2025-01-24 06:59:12.522	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm6aevjtp008fcc8f4w0129ph	PROJECT_APPLICATION	New R&D Project Opportunity!	f	2025-01-24 06:59:12.541	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm6aevjtd008dcc8fq6og7vq5	PROJECT_APPLICATION	New R&D Project Opportunity!	f	2025-01-24 06:59:12.53	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm6aevjqz0083cc8fczwlchcq	PROJECT_APPLICATION	New R&D Project Opportunity!	f	2025-01-24 06:59:12.444	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm6aevjsa0089cc8fd6er8meh	PROJECT_APPLICATION	New R&D Project Opportunity!	f	2025-01-24 06:59:12.463	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm99olvk300arqkvphbrwpmmi	WEBINAR_STATUS	New webinar : climate change	f	2025-04-09 08:42:58.179	cm8r0njis000xqkvph7uvdoul	\N	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm99olvkc00atqkvpa70grz8r	WEBINAR_STATUS	New webinar : climate change	f	2025-04-09 08:42:58.188	cm7buwrcr001rci0u6t0vdses	\N	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm99olvme00azqkvp0mon4usb	WEBINAR_STATUS	New webinar : climate change	f	2025-04-09 08:42:58.263	cm8e26tbz005id9loq3ev72ab	\N	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm99olvnk00b5qkvp9u01gly9	WEBINAR_STATUS	New webinar : climate change	f	2025-04-09 08:42:58.304	cm8xzj0v5001oqkvp8xq71nst	\N	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm99olvnz00b7qkvp4tei1dv0	WEBINAR_STATUS	New webinar : climate change	f	2025-04-09 08:42:58.32	cm8y0x7sd0020qkvp1qmjdekn	\N	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm99olvod00b9qkvpvqwwde6a	WEBINAR_STATUS	New webinar : climate change	f	2025-04-09 08:42:58.334	cm8y11d6n0022qkvpgc5li7vq	\N	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm99olvop00bdqkvpi3ra254n	WEBINAR_STATUS	New webinar : climate change	f	2025-04-09 08:42:58.345	cm7h7gyrt002pso890fkrwepp	\N	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm99olvp800bjqkvpzkpg0n8i	WEBINAR_STATUS	New webinar : climate change	f	2025-04-09 08:42:58.364	cm8y8wp3r002uqkvp4bdcykta	\N	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm99olvpe00bnqkvpiotu4bc0	WEBINAR_STATUS	New webinar : climate change	f	2025-04-09 08:42:58.37	cm91modb9003mqkvpqdw730kg	\N	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm99olvpo00bpqkvpixf9l1rj	WEBINAR_STATUS	New webinar : climate change	f	2025-04-09 08:42:58.381	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm99olvoz00bhqkvp8a1pq2g3	WEBINAR_STATUS	New webinar : climate change	t	2025-04-09 08:42:58.355	cm8y560rg002cqkvpcl096t4j	\N	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm7h6z0d20026so89idb8h09a	PROJECT_APPLICATION	New internship Opportunity!	t	2025-02-23 05:32:02.582	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm943zkq4005vqkvphyrvhgl1	PROJECT_APPLICATION	New application received for your project	t	2025-04-05 11:06:54.507	\N	\N	\N	\N	\N	\N	cm7eo331z003kci0uome0aeko	\N	\N	/projects/student
cm99olvoj00bbqkvpy3qhr3f0	WEBINAR_STATUS	New webinar : climate change	f	2025-04-09 08:42:58.339	\N	\N	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm68845hh005kcc8ffb6hy1hi	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.197	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68845gy005ccc8fwv3ldne1	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.179	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889dxx0063cc8fel0kfk99	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.437	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889dzd006rcc8f19w95cxq	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.49	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889dzo006xcc8fefyn91ds	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.5	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889dzu0071cc8ftld3ej3t	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.507	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889e0a007dcc8fm78sa9h6	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.523	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889dx5005rcc8f163waw7d	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.41	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm7u6h6wy0040d9lotxoqwhqo	PROJECT_APPLICATION	New R&D Project Opportunity!	f	2025-03-04 07:39:11.542	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm9443nqe005zqkvp3i7pcgjm	PROJECT_APPLICATION	The student is currently reviewing your response to "Data analysis for any real-time application.".	t	2025-04-05 11:10:05.03	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	cm7eo331z003kci0uome0aeko	\N	\N	/professor-profile/cm7bnt2gb000cci0ufm0bc3ji
cm6ay4tv0009lcc8ftkd2sz2v	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.157	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4tvd009rcc8fs4j5fas1	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.169	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4tw200a3cc8fne2qbzbq	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.194	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4tw700a5cc8fohbpd7rt	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.199	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4tvx009zcc8ftb4voe3o	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.189	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4tuf009dcc8fmohjvy2c	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.135	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4tvg009tcc8fnf0xihml	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.172	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4tw000a1cc8fibzf6twv	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.192	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay5a8l00afcc8fn2g5xkf1	PROJECT_APPLICATION	New application received for your project	f	2025-01-24 15:58:39.381	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6aya97k00amcc8fvwcmzjxs	PROJECT_APPLICATION	New application received for your project	f	2025-01-24 16:02:31.329	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm99olvm700axqkvpk51rafo7	WEBINAR_STATUS	New webinar : climate change	f	2025-04-09 08:42:58.255	cm8siry7c0014qkvp5lpknqs4	\N	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm99olvor00bfqkvpqx3eb8k1	WEBINAR_STATUS	New webinar : climate change	f	2025-04-09 08:42:58.348	cm943jk4v005mqkvpishix2za	\N	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm99olvpb00blqkvp2n2ji3ma	WEBINAR_STATUS	New webinar : climate change	f	2025-04-09 08:42:58.367	cm8ykh11u003aqkvpxkle43wm	\N	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm99olvps00brqkvps5d08hb4	WEBINAR_STATUS	New webinar : climate change	f	2025-04-09 08:42:58.385	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm99olvq500bvqkvphcfo8mux	WEBINAR_STATUS	New webinar : climate change	f	2025-04-09 08:42:58.397	\N	cm99k8l2x00a7qkvp71r2c6f8	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm99olvq800bxqkvpcooxpzj8	WEBINAR_STATUS	New webinar : climate change	f	2025-04-09 08:42:58.4	\N	cm8g567pv000d86v8l7assu9z	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm99olvlr00avqkvp3d4gwyfp	WEBINAR_STATUS	New webinar : climate change	t	2025-04-09 08:42:58.239	cm8hq3hta000j86v8pfx6miy3	\N	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm9ik6rka00b4d5abohkr6tfz	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-15 13:49:10.28	\N	cm99u7rb800c4qkvpqgrj7f1y	\N	\N	\N	\N	cm9ik6rie00b2d5abql2ezhie	\N	\N	/projects/student
cm9ik6rki00b6d5aberv2twya	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-15 13:49:10.29	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	cm9ik6rie00b2d5abql2ezhie	\N	\N	/projects/student
cm9ik6rkr00b8d5abzujki44g	PROJECT_APPLICATION	New Student Proposal!	t	2025-04-15 13:49:10.299	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	\N	\N	cm9ik6rie00b2d5abql2ezhie	\N	\N	/projects/student
cm7u6jqqb0045d9lovt63phfv	PROJECT_APPLICATION	New application received for your project	f	2025-03-04 07:41:10.548	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm9ik6rmk00bgd5abm6tmaf0e	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-15 13:49:10.365	\N	\N	\N	\N	\N	\N	cm9ik6rie00b2d5abql2ezhie	\N	\N	/projects/student
cm7h7697o002nso898843e9kn	PROJECT_APPLICATION	Congratulations you are one step ahead!\n      Your application for project is now under review.\n      We will notify you of any updates.	t	2025-02-23 05:37:40.644	\N	\N	\N	\N	\N	\N	\N	\N	\N	/student-profile/cm7enqzeu003fci0u4wc8hxpe
cm6ay4tvn009vcc8fg9bn6bo6	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.179	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4twn00abcc8fyiyooj4o	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.215	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4tv5009ncc8fhpecga10	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.162	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm944e1h40066qkvp4rb5vftd	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:18:09.4	cm8y2m96j0027qkvplbl63jlf	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm83815mg004md9loi6ousooo	WEBINAR_STATUS	New webinar : test	f	2025-03-10 15:32:38.2	cm7buwrcr001rci0u6t0vdses	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6ay4tvu009xcc8f4hxiytxe	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.186	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm83815na004qd9loswtc1nka	WEBINAR_STATUS	New webinar : test	f	2025-03-10 15:32:38.23	cm7h7gyrt002pso890fkrwepp	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm944e1h80068qkvpr607vdb4	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:18:09.404	cm8r0njis000xqkvph7uvdoul	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm944e1hc006aqkvparfl7d5d	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:18:09.408	cm7buwrcr001rci0u6t0vdses	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm83815o6004wd9lo6yz3jlhd	WEBINAR_STATUS	New webinar : test	f	2025-03-10 15:32:38.262	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6ay4twh00a9cc8fsnsp46cg	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.21	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm83815og004yd9loeq86knz4	WEBINAR_STATUS	New webinar : test	f	2025-03-10 15:32:38.272	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	\N	\N	\N	/webinars
cm83815oz0050d9loiq93yjle	WEBINAR_STATUS	New webinar : test	f	2025-03-10 15:32:38.292	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm83815nq004ud9lovyw01efi	WEBINAR_STATUS	New webinar : test	f	2025-03-10 15:32:38.246	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6aevjqo007zcc8fdjnayu0e	PROJECT_APPLICATION	New R&D Project Opportunity!	t	2025-01-24 06:59:12.432	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm83815nj004sd9losdfytggb	WEBINAR_STATUS	New webinar : test	f	2025-03-10 15:32:38.24	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6exueni0013j9dnffej6zud	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.59	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm83815ll004kd9lo0ubevr64	WEBINAR_STATUS	New webinar : test	f	2025-03-10 15:32:38.165	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7h7mp32002vso89hpaxk8w7	PROJECT_APPLICATION	New application received for your project	f	2025-02-23 05:50:27.71	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exuenv0019j9dn4hd7fjqy	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.604	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm944e1hi006cqkvp241wngc6	PROJECT_APPLICATION	New phd position Opportunity!	t	2025-04-05 11:18:09.414	cm8hq3hta000j86v8pfx6miy3	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm83815ms004od9lo3fzxnlh1	WEBINAR_STATUS	New webinar : test	f	2025-03-10 15:32:38.212	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6exueo6001dj9dns2v938t3	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.614	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exueog001lj9dnymoqzdml	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.624	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exueoi001nj9dnax8tycml	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.626	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exueot001tj9dnh2lar0v3	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.637	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exueiy0007j9dnny10uhhf	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.427	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exuejj000lj9dn9q8335b2	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.447	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exueje000hj9dnq3htm15k	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.442	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6548ga00029cc8f131qcazc	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.817	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548ga3002bcc8fgtio88je	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.82	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm5pdzx7q0067tuofa42ux85v	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:51:27.206	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pdzx5j005htuof7j63s57h	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:51:27.128	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pdzx5s005jtuof15ed6ky5	PROJECT_APPLICATION	New Student Proposal!	t	2025-01-09 13:51:27.136	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pdzx6w005ttuof4z7xhb3y	PROJECT_APPLICATION	New Student Proposal!	t	2025-01-09 13:51:27.177	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pdzx75005xtuof90cdjexl	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:51:27.185	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pdzx6l005ptuoffl1xrcox	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:51:27.15	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pdzx72005vtuoff8ykjvxi	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:51:27.182	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pdzx78005ztuofj32no8em	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:51:27.188	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm5pdzx7j0063tuofv6sj6gv8	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-09 13:51:27.199	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm6exuejr000pj9dnu9sahaja	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.456	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exuen1000vj9dn72piu37x	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.574	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65k7000xppmyj5jzf56j	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.727	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65m6001bppmyp1bgiogi	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.799	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65lv0017ppmyr1m2qa7h	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.787	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65mc001fppmyeh8nhkr1	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.804	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65mq001lppmyohn9f0iv	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.818	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65jv000vppmy1unc991r	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.714	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6548g7u0015cc8fs4wr0u55	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.738	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g87001bcc8fbun6v5sm	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.752	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g8h001fcc8flen9gzxi	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.761	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g8r001ncc8fiu37tz46	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.771	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g8t001pcc8fdbp8qxm8	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.774	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g8m001jcc8fpvmyspj4	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.766	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g97001vcc8fgxd483lh	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.788	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g6x000ncc8fzxa7oca3	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.705	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g6o000jcc8fzjcpr8e0	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.696	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm944e1i2006eqkvp8wcaxx5t	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:18:09.435	cm8siry7c0014qkvp5lpknqs4	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6548g75000rcc8f4p87tjmb	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.714	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7gad1sf0015so89w6bjm1xr	PROJECT_APPLICATION	New application received for your project	t	2025-02-22 14:19:10.287	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6548g7k000xcc8f5o0sbsss	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.728	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g8c001dcc8f8c8wjts7	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.756	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g810017cc8fs39fz1s3	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.745	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g8k001hcc8frc9785fe	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.764	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g93001tcc8fw2zprozc	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.784	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g8z001rcc8f1ofzqsqm	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.779	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7k5t0ru0038so891e2km5oj	PROJECT_APPLICATION	New R&D Project Opportunity!	f	2025-02-25 07:22:42.089	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm6548g70000pcc8fu50vehyr	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.708	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7k5t0s1003aso89bbfb93c7	PROJECT_APPLICATION	New R&D Project Opportunity!	t	2025-02-25 07:22:42.098	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm6548g7c000vcc8f466xicki	WEBINAR_STATUS	New webinar : testyt 	t	2025-01-20 14:02:27.721	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g6f000fcc8f6cdmxtuo	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.687	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g7m000zcc8f415n7j3p	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.731	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g7p0011cc8f37bgtf9b	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.734	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g840019cc8fuv611fdz	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.749	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g8o001lcc8f5k6336u9	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.769	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g6a000dcc8fhk690fhp	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.683	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm944e1ig006gqkvp20ld9qs2	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:18:09.448	cm8e26tbz005id9loq3ev72ab	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6548g6i000hcc8fmx8fuvmx	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.691	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm7gaeh0f0018so89at2sdt4a	PROJECT_APPLICATION	Your application for project has been rejected.\n      Thank you for your interest.	t	2025-02-22 14:20:16.671	\N	\N	\N	\N	\N	\N	\N	\N	\N	/student-profile/cm7enqzeu003fci0u4wc8hxpe
cm6548g9l001zcc8fl9d19vz5	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.801	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g9f001xcc8ful5jtvyy	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.795	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g9p0021cc8f1p52n9sv	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.805	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g9t0023cc8f3kdh5yi3	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.81	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g9y0027cc8f55kotgaw	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.815	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548gaa002fcc8f0kvek9f0	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.826	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g9w0025cc8f8b4s5chk	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.812	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548ga5002dcc8fkdlb3tg2	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.822	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm71y65m9001dppmyv2hpttbg	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.802	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65mn001jppmy9wrkkbss	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.816	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65le0013ppmyea2rc2dt	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.771	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65mt001nppmykmhvvnar	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.821	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65my001pppmy21ozdgu2	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.826	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65l5000zppmyq2g8oytq	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.762	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65la0011ppmyc5026dyb	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.767	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65lh0015ppmydpmpf3s9	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.774	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm944e1in006kqkvp3a7n1xmz	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:18:09.456	cm8wde7500018qkvphzfy1u1c	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm944e1il006iqkvpe2yifrxw	PROJECT_APPLICATION	New phd position Opportunity!	t	2025-04-05 11:18:09.453	cm8ilujfa001586v8yi68ke17	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm8htlqxp000s86v8dvl3r50c	PROJECT_APPLICATION	New Student Proposal!	f	2025-03-20 20:45:17.339	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	\N	\N	cm8htlqvq000q86v8fhnxzcg2	\N	\N	/projects/student
cm8htlqxz000u86v8tn1b86xu	PROJECT_APPLICATION	New Student Proposal!	f	2025-03-20 20:45:17.352	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	cm8htlqvq000q86v8fhnxzcg2	\N	\N	/projects/student
cm8htlqy5000w86v84aqvb0yl	PROJECT_APPLICATION	New Student Proposal!	f	2025-03-20 20:45:17.357	\N	cm8g567pv000d86v8l7assu9z	\N	\N	\N	\N	cm8htlqvq000q86v8fhnxzcg2	\N	\N	/projects/student
cm71y65n8001tppmyt51ezzfg	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.836	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65nt0023ppmyc7hls557	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.858	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65nr0021ppmype32u6g2	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.855	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65nd001vppmyjicm1fg1	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.841	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65oy002hppmyvxw1maaq	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.898	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65nk001xppmym9gv5eke	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.848	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65p3002lppmym1gasgvt	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.904	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65p7002nppmys0271kc8	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.907	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm944e1iw006oqkvpzegv228u	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:18:09.465	cm8y0x7sd0020qkvp1qmjdekn	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm944e1j7006uqkvp13wbmm7f	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:18:09.475	cm7h7gyrt002pso890fkrwepp	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm944e1ji0070qkvprf3vg2dk	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:18:09.487	cm8y8wp3r002uqkvp4bdcykta	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm944e1jl0072qkvpsrurwsrz	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:18:09.489	cm8ykh11u003aqkvpxkle43wm	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm944e1js0074qkvpz8vgh8s7	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:18:09.497	cm91modb9003mqkvpqdw730kg	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm99olvpx00btqkvpjajx9cpi	WEBINAR_STATUS	New webinar : climate change	f	2025-04-09 08:42:58.389	\N	cm95lmu61009fqkvpe8b582g5	\N	\N	cm99oks3y00akqkvp630pcjk4	\N	\N	\N	\N	/webinars
cm9ik6rlm00bad5ab94wev3gx	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-15 13:49:10.33	\N	cm95lmu61009fqkvpe8b582g5	\N	\N	\N	\N	cm9ik6rie00b2d5abql2ezhie	\N	\N	/projects/student
cm9ik6rls00bcd5abs6c258l6	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-15 13:49:10.336	\N	cm99k8l2x00a7qkvp71r2c6f8	\N	\N	\N	\N	cm9ik6rie00b2d5abql2ezhie	\N	\N	/projects/student
cm9ik6rlz00bed5ab4x68ebqv	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-15 13:49:10.343	\N	cm8g567pv000d86v8l7assu9z	\N	\N	\N	\N	cm9ik6rie00b2d5abql2ezhie	\N	\N	/projects/student
cm8htlqyd000y86v8b5krli8r	PROJECT_APPLICATION	New Student Proposal!	f	2025-03-20 20:45:17.365	\N	\N	\N	\N	\N	\N	cm8htlqvq000q86v8fhnxzcg2	\N	\N	/projects/student
cm944e1j3006sqkvp1mxziss0	PROJECT_APPLICATION	New phd position Opportunity!	t	2025-04-05 11:18:09.471	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm68819i5003pcc8f397ls7jm	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-22 18:12:09.437	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6548g7a000tcc8fq6io93x5	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.718	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g6u000lcc8fsy9ij5cm	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.702	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm6548g7s0013cc8f4b7m7eex	WEBINAR_STATUS	New webinar : testyt 	f	2025-01-20 14:02:27.736	\N	\N	\N	\N	\N	\N	\N	\N	\N	/webinars
cm8iymzwp003686v8dtgp9hea	WEBINAR_STATUS	New webinar : Climate Change	f	2025-03-21 15:53:59.881	cm7h7gyrt002pso890fkrwepp	\N	\N	\N	cm8g5fr78000h86v8tlwi9090	\N	\N	\N	\N	/webinars
cm8iymzws003886v85omnpl9c	WEBINAR_STATUS	New webinar : Climate Change	f	2025-03-21 15:53:59.884	cm8e26tbz005id9loq3ev72ab	\N	\N	\N	cm8g5fr78000h86v8tlwi9090	\N	\N	\N	\N	/webinars
cm68819ib003tcc8fv4jfalo5	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-22 18:12:09.443	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm8iymzx4003c86v862qly620	WEBINAR_STATUS	New webinar : Climate Change	f	2025-03-21 15:53:59.896	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	cm8g5fr78000h86v8tlwi9090	\N	\N	\N	\N	/webinars
cm68845ff004icc8fxm5c1eqo	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:14:24.123	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm8iymzvt003086v8qal87oab	WEBINAR_STATUS	New webinar : Climate Change	t	2025-03-21 15:53:59.847	cm8ilujfa001586v8yi68ke17	\N	\N	\N	cm8g5fr78000h86v8tlwi9090	\N	\N	\N	\N	/webinars
cm6889dyd006dcc8fil6ntobt	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.453	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm944e1iz006qqkvpha2lg30f	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:18:09.468	cm8y11d6n0022qkvpgc5li7vq	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889dz7006ncc8f2mkgcyeq	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.484	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6889dy9006bcc8fk87c3x3t	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-22 18:18:28.449	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8ph0032vhsh27xn3qcv	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.854	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8pd002yvhshsxw0s1pr	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.849	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8pj0034vhsh9ys50bon	PROJECT_APPLICATION	New phd position Opportunity!	t	2025-01-16 14:14:16.856	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8pf0030vhshnxkxt2m7	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.852	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8oh002avhsh54vygn30	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.818	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8o60024vhshjousc47a	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.806	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8oo002gvhsh7ykh4n8d	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.824	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8ov002kvhshdi41ina2	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.831	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8p8002uvhsh3mh3vqfg	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.845	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8pl0036vhshiu7tc2vw	PROJECT_APPLICATION	New phd position Opportunity!	t	2025-01-16 14:14:16.857	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8p4002svhsh17p2thud	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.84	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm5zew8ma001qvhsh1cqz1ga3	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-01-16 14:14:16.736	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60dtx4e008bvhshh7lrl53i	PROJECT_APPLICATION	New Internship Opportunity!	t	2025-01-17 06:32:15.086	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx3u007zvhshovspckrv	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.067	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm60dtx4x008fvhshjnyipudf	PROJECT_APPLICATION	New Internship Opportunity!	f	2025-01-17 06:32:15.105	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/business
cm5pdi5nz004gtuofxks0dpag	PROJECT_APPLICATION	New Student Proposal!	t	2025-01-09 13:37:38.351	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm6ay4tu60099cc8foj5eg3k0	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.126	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4tuy009jcc8fktjlsmbe	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.155	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4tth008zcc8fpb3815w8	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.102	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6ay4tu20097cc8fstx1pk60	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-24 15:58:18.122	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exuejg000jj9dnic0b4473	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.445	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exuek9000rj9dnuapqq3zk	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.473	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exuenf0011j9dnpywfhwy5	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.588	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm6exueob001hj9dnfpe77ms3	PROJECT_APPLICATION	New internship Opportunity!	f	2025-01-27 11:01:16.619	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm60ttu2o00gdvhshj7fultx0	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-17 14:00:04.993	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm660nb7v002zcc8ftsl28dln	PROJECT_APPLICATION	New Industry Collaboration Opportunity!	f	2025-01-21 05:09:48.812	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65mg001hppmy1vthbpg5	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.809	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65m00019ppmywkl9tv9u	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.792	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65n5001rppmy8es4s8ne	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.834	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65nn001zppmyzld72vki	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.851	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65o9002bppmyfet49cc0	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.873	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65og002dppmy2qnioe5c	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.881	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65o30027ppmycde2uvve	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.867	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65p1002jppmyia3djfrw	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.901	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65o00025ppmy6vovxdjs	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.864	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm71y65op002fppmyjym8teja	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-02-12 13:29:06.889	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm944e1jd006wqkvp96zbqww7	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:18:09.481	cm943jk4v005mqkvpishix2za	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm944e1jg006yqkvpbgzriecf	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:18:09.485	cm8y560rg002cqkvpcl096t4j	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm9ccoqqn0016d5ab6vw28fp3	PROJECT_APPLICATION	New application received for your project "Statistical Data Analysis": Professor Sarita Azad from IIT Mandi, School of Mathematical and Statistical Sciences	t	2025-04-11 05:32:35.036	cm8ilujfa001586v8yi68ke17	\N	\N	\N	\N	\N	cm8o3t054000iqkvp8ct19zqx	\N	\N	/projects/student
cm9k5wa6j00c5d5abjf6yb8n9	PROJECT_APPLICATION	New application received for your project "Related Physical Metallurgy,Mechanical Metallurgy,Computational Metallurgy with the Application of AI/ML.": Professor Rahul Vaish from IIT Mandi, The School of Mechanical and Materials Engineering	f	2025-04-16 16:44:38.921	cm9ejbjqx008kd5abyfe6ey4h	\N	\N	\N	\N	\N	cm9ik6rie00b2d5abql2ezhie	\N	\N	/projects/student
cm60ddv5l006avhshq3cdjci5	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 06:19:46.042	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60ddv65006ivhshqmkfcmaj	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 06:19:46.061	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60ddv6b006mvhsh0c9uklb7	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 06:19:46.067	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60ddv68006kvhshv8vl43j6	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 06:19:46.064	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm60ddv6g006ovhshfz031bhz	PROJECT_APPLICATION	New Student Proposal!	f	2025-01-17 06:19:46.072	\N	\N	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm8iymzwf003286v8f1zmindd	WEBINAR_STATUS	New webinar : Climate Change	f	2025-03-21 15:53:59.871	cm7buwrcr001rci0u6t0vdses	\N	\N	\N	cm8g5fr78000h86v8tlwi9090	\N	\N	\N	\N	/webinars
cm8iymzx7003e86v8x51w5dbk	WEBINAR_STATUS	New webinar : Climate Change	f	2025-03-21 15:53:59.9	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	cm8g5fr78000h86v8tlwi9090	\N	\N	\N	\N	/webinars
cm8iymzxb003g86v8xzn7rylv	WEBINAR_STATUS	New webinar : Climate Change	f	2025-03-21 15:53:59.903	\N	cm8g567pv000d86v8l7assu9z	\N	\N	cm8g5fr78000h86v8tlwi9090	\N	\N	\N	\N	/webinars
cm8iymzwv003a86v8f3jbkkl8	WEBINAR_STATUS	New webinar : Climate Change	t	2025-03-21 15:53:59.887	cm8hq3hta000j86v8pfx6miy3	\N	\N	\N	cm8g5fr78000h86v8tlwi9090	\N	\N	\N	\N	/webinars
cm944e1iq006mqkvp6t7iq1cn	PROJECT_APPLICATION	New phd position Opportunity!	f	2025-04-05 11:18:09.458	cm8xzj0v5001oqkvp8xq71nst	\N	\N	\N	\N	\N	\N	\N	\N	/projects/professor
cm9cdvrcr003kd5abqv20n37r	PROJECT_APPLICATION	Congratulation! Student has considered your response for the project "Data-Driven Machine Learning Approaches for Predicting Extreme Weather Events in Complex Terrains"	t	2025-04-11 06:06:01.968	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	cm8we6ppc001dqkvpihqhfswb	\N	\N	/projects/professor
cm9l74g3k00cpd5ab50d65fzb	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-17 10:06:45.63	\N	cm99u7rb800c4qkvpqgrj7f1y	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm9l74g3u00crd5abokuyjmlx	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-17 10:06:45.643	\N	cm7bnt2gb000cci0ufm0bc3ji	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm9l74g4100ctd5ab95wjbu4a	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-17 10:06:45.649	\N	cm7h6q8g3001sso89u7c7ua99	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm9l74g5200cxd5abu4pyckol	PROJECT_APPLICATION	New Student Proposal!	f	2025-04-17 10:06:45.687	\N	cm99k8l2x00a7qkvp71r2c6f8	\N	\N	\N	\N	\N	\N	\N	/projects/student
cm8iymzwm003486v8g7t2kvtf	WEBINAR_STATUS	New webinar : Climate Change	f	2025-03-21 15:53:59.879	\N	\N	\N	\N	cm8g5fr78000h86v8tlwi9090	\N	\N	\N	\N	/webinars
\.


--
-- Data for Name: Patent; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."Patent" (id, title, description, "professorId", "createdAt", "updatedAt", "imageUrl") FROM stdin;
\.


--
-- Data for Name: Position; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."Position" (id, title, "startYear", "endYear", current, "professorId", institution) FROM stdin;
cmaf0vx5t003bs0e7b8qk51ax	Associate Prof.	2021	2025	t	cm7bnt2gb000cci0ufm0bc3ji	School of Mathematical and Statistical Sciences (SMSS), Indian                 Institute of Technology Mandi (IIT Mandi), Himachal Pradesh, India
cmaf0vx5t003cs0e7q973kq9z	 Assistant Prof.	2011	2021	f	cm7bnt2gb000cci0ufm0bc3ji	SMSS, IIT Mandi, India
cmaf0vx5t003ds0e75spguke4	Project Associate	2010	2011	f	cm7bnt2gb000cci0ufm0bc3ji	Institute of Defense Studies and Analyses (IDSA), New Delhi, India.
\.


--
-- Data for Name: Professor; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."Professor" (id, email, title, university, "photoUrl", website, degree, "createdAt", "updatedAt", password, department, "fullName", location, "phoneNumber", "position", "superAdminId", "isApproved", bio, "googleScholar", "idCard") FROM stdin;
cm99u7rb800c4qkvpqgrj7f1y	rishikesh@iitmandi.ac.in	Assistant Professor 	Indian Institute of Technology, Mandi 	https://res.cloudinary.com/dhpxf86op/image/upload/v1744198721/sojdtxxtp05l3mx4zokh.jpg	https://sites.google.com/view/yadav-rishikesh	PhD	2025-04-09 11:19:57.188	2025-04-11 05:36:24.604	$2b$10$PNPX300pDyrxL4pJY5bDMOUGVGMZZOdE0jAMTkOPJ7FxmvQAHqAp2	School of Mathematical of Statistical Science	Rishikesh Yadav	India 			\N	t	I am an Assistant Professor at IIT Mandi, India, since December 2024. Prior to joining IIT Mandi, I was a postdoctoral research fellow at HEC Montr├®al and McGill University. I did my Ph.D. in 2022 in Statistics at the King Abdullah University of Science and Technology (KAUST), under the supervision of Prof. Rapha├½l Huser. My primary research interests and areas include: Extreme Value Theory,  Spatial and spatiotemporal modeling, Bayesian Computing, Data Science, and Environmetrics 	https://scholar.google.com/citations?user=k4bIWLoAAAAJ&hl=en	https://res.cloudinary.com/dhpxf86op/image/upload/v1744197596/clodbhwnp6ozvrdmcgsh.jpg
cma47dcbb000gs0e7rxswfyem	dheeraj@iitmandi.ac.in	Assistant Professor	Indian Institute of Technology Mandi	\N	https://smme.iitmandi.ac.in/dedicated.html?data=5		2025-04-30 17:21:17.975	2025-04-30 17:21:17.975	$2b$10$Rhp2gsvcF2KcpL2vBEfgZe3qnnGUybEAyJhbjhPYYSb1NuyiMPN3C	School of Mechanical and Materials Engineering	Dheeraj Prakashchand Dube	India			\N	t			https://res.cloudinary.com/dhpxf86op/image/upload/v1746033677/cvqjpgyg1pfmeccqrvvu.png
cm7h6q8g3001sso89u7c7ua99	rahul@iitmandi.ac.in	Professor	IIT Mandi	https://res.cloudinary.com/dhpxf86op/image/upload/v1743780610/scn8jxt93mund5xntyj3.png	https://faculty.iitmandi.ac.in/~rahul/		2025-02-23 05:25:13.155	2025-04-04 15:30:11.321	$2b$10$QD6kxyUtchRHq7fflkZOO.YiTYP3r/pBW/wePBNLPCz/M2NcqDiXq	The School of Mechanical and Materials Engineering	Rahul Vaish	India			\N	t			https://res.cloudinary.com/dhpxf86op/image/upload/v1740288312/lreawgi3dldh8lf6l8te.jpg
cm95lmu61009fqkvpe8b582g5	raj@iitmandi.ac.in	Assistant Professor	IIT Mandi	\N	https://www.linkedin.com/in/rajkiranntu/		2025-04-06 12:08:39.482	2025-04-06 12:08:39.482	$2b$10$NG0fGb3fJ6cgWfTaq9doCOZuLxJwnKKatQDfMu25vnQyBj/l9u3OS	Mechanical and Materials Engineering	Raj  Kiran	India			\N	t			https://res.cloudinary.com/dhpxf86op/image/upload/v1743941318/fcp98sesxuf9o74s9ajq.jpg
cmae823eu002ss0e7k1fwupfd	lalitk@gmail.com	Associate professor 	IIT Bombay	\N	https://www.ese.iitb.ac.in/faculty/lalit-kumar		2025-05-07 17:38:14.598	2025-05-07 17:38:14.598	$2b$10$3kmhz33t.63we2WeiFT/8e1X5kHWPjb6RzVb8I9Yh3mzvL9mI8/Zm	Energy Science & Engineering 	Lalit Kumar	India 			\N	t			https://res.cloudinary.com/dhpxf86op/image/upload/v1746639494/oflqflq7t87mtew0pz0g.png
cm99k8l2x00a7qkvp71r2c6f8	tanmay@iitmandi.ac.in	Assistant Professor	IIT Mandi	https://res.cloudinary.com/dhpxf86op/image/upload/v1744181030/xge1e7ridcj1m7qwrnhb.jpg	https://sites.google.com/view/tanmaykayal		2025-04-09 06:40:39.609	2025-04-09 06:43:50.844	$2b$10$o.oiEHhTmnFbFBrHhBPHdOKoDO7jjHYd0gd1H5TCBt9Z7yMS76SCS	SMSS	Tanmay Kayal	India			\N	t			https://res.cloudinary.com/dhpxf86op/image/upload/v1744180838/jnkuxo4fnrrnz196k2da.jpg
cm8g567pv000d86v8l7assu9z	ankursuri@gmail.com	Teaching Professor	University of Washington, Tacoma	https://res.cloudinary.com/dhpxf86op/image/upload/v1744184938/ochedopmgblwp3fxmagp.jpg	https://directory.tacoma.uw.edu/employee/asuri		2025-03-19 16:33:35.635	2025-04-09 07:48:58.71	$2b$10$2DmVLuwf/9W8HUgRKqcII.tkC2oO8.sAN15.TijKnLfwsstOLKe9W	School of Engineering and Technology	Ankur Suri	United States			\N	t			https://res.cloudinary.com/dhpxf86op/image/upload/v1742402015/dcywhshkdxjmjmp4a6d1.jpg
cmaeuzjex002ys0e7smzviyxr	muslim@iitmandi.ac.in	Professor 	IIT Mandi 	https://res.cloudinary.com/dhpxf86op/image/upload/v1746682269/hd0etkgksota7rrmc5vw.jpg	www.iitmandi.ac.in	PhD	2025-05-08 04:20:06.537	2025-05-08 05:31:10.53	$2b$10$ge38I3iAyTxhbDg7i.jfqekU6yG7i4tv3xMqOpnMfZS7/BgWTo3ki	School of Mathematical and Statistical Sciences 	Dr Muslim  Malik	India			\N	t		https://scholar.google.com/citations?user=v6adokoAAAAJ&hl=en	
cm7bnt2gb000cci0ufm0bc3ji	sarita@iitmandi.ac.in	Associate Prof.	IIT Mandi	https://res.cloudinary.com/dhpxf86op/image/upload/v1739954907/yvinlp5hjrrfzn8vgdig.jpg	https://faculty.iitmandi.ac.in/~sarita/	Ph.D.	2025-02-19 08:36:41.771	2025-05-08 07:05:15.34	$2b$10$2Ho.R5NECgviQoZh3bU9QuY08YlC/dQxDJqe3f.SHgdIXCgQDTuaS	School of Mathematical and Statistical Sciences	Sarita Azad	India 	9736548922		\N	t	I am faculty of Statistics and Data Science at the Indian Institute of Technology (IIT) Mandi. With a Ph.D. in Applied Mathematics and over 13 years of teaching and research experience, my journey has been driven by a passion for unraveling complex problems through the lens of data and statistical methodologies.\r\n	https://scholar.google.com/citations?user=oriVcz4AAAAJ&hl=en	https://res.cloudinary.com/dhpxf86op/image/upload/v1739954201/z3pelnyibnrdn9k5mf4w.png
cmafmbeex0045s0e7z04fc1wl	vishwajeet@iitrpr.ac.in	Associate Professor	Indian Institute of Technology Ropar	https://res.cloudinary.com/dhpxf86op/image/upload/v1746724148/uzykyi5yomzwgocf90u2.jpg	https://www.iitrpr.ac.in/chemical/People/faculty/vishwajeet.php	Ph.D.	2025-05-08 17:05:09.561	2025-05-08 17:09:08.635	$2b$10$zfpMhuqGL3zpDjm195W/O.CDT6PSvU/7KSCVPwH52cQZHkl8AcXDO	Chemical Engineering	Vishwajeet Mehandia	India			\N	t		https://scholar.google.co.in/citations?user=Fyn4knsAAAAJ&hl=en	https://res.cloudinary.com/dhpxf86op/image/upload/v1746723908/lmwffbq00lndlnbtljho.png
\.


--
-- Data for Name: ProfessorApplication; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."ProfessorApplication" (id, "projectId", "professorId", name, email, "phoneNumber", description, "createdAt", status, resume) FROM stdin;
cm92eytwz004fqkvp7x6i0tow	cm7eo331z003kci0uome0aeko	cm7bnt2gb000cci0ufm0bc3ji	Sarita Azad	sarita@iitmandi.ac.in	\N	I have a position ...we can discuss.	2025-04-04 06:38:43.187	ACCEPTED	
cm92c0f0s003sqkvps378xnuh	cm8we6ppc001dqkvpihqhfswb	cm7bnt2gb000cci0ufm0bc3ji	Sarita Azad	sarita@iitmandi.ac.in	\N	Hi Pratik, can we discuss here, what are u looking for??Since I work on the same topics u mentioned we an discuss.	2025-04-04 05:15:58.348	ACCEPTED	
cm9cepeoa0053d5ab37zno2tu	cm9cenkgc004jd5abbsi7nnhe	cm7bnt2gb000cci0ufm0bc3ji	Sarita Azad	sarita@iitmandi.ac.in	\N	I have positione available	2025-04-11 06:29:05.267	ACCEPTED	
cm9ccoqo60014d5abej06efhd	cm8o3t054000iqkvp8ct19zqx	cm7bnt2gb000cci0ufm0bc3ji	Sarita Azad	sarita@iitmandi.ac.in	\N	I have a position available. As discussed apply online @iit mandi website..	2025-04-11 05:32:34.949	ACCEPTED	
cm9k5wa5v00c3d5abt8wzsghv	cm9ik6rie00b2d5abql2ezhie	cm7h6q8g3001sso89u7c7ua99	Rahul Vaish	rahul@iitmandi.ac.in	\N	I have replied at chat.	2025-04-16 16:44:38.899	PENDING	
cm9lm3b6900did5abh07df5u9	cm9l8a3df00d3d5ab4jj9otbn	cm7bnt2gb000cci0ufm0bc3ji	Sarita Azad	sarita@iitmandi.ac.in	\N	Hi...did u apply for IIT Mandi online application??	2025-04-17 17:05:46.832	ACCEPTED	
\.


--
-- Data for Name: ProfessorTag; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."ProfessorTag" (id, category, subcategory, "professorId") FROM stdin;
cm99vramq00cjqkvp4wnpizlg	Applied Mathematics	Probability and Statistics	cm99u7rb800c4qkvpqgrj7f1y
cmaexixjr0038s0e7kpobfvx0	Applied Mathematics	Mathematical Physics	cmaeuzjex002ys0e7smzviyxr
cmaf0vx5u003is0e7lyzn7u41	Applied Mathematics	Data Science & Machine Learning	cm7bnt2gb000cci0ufm0bc3ji
cmaf0vx5u003js0e7zezienct	Earth Sciences	Meteorology	cm7bnt2gb000cci0ufm0bc3ji
cmaf0vx5u003ks0e7wrimv8yp	Applied Mathematics	Probability and Statistics	cm7bnt2gb000cci0ufm0bc3ji
\.


--
-- Data for Name: Project; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."Project" (id, topic, content, timeline, tags, status, "professorId", "businessId", "superAdminId", "createdAt", "studentId", type, "updatedAt", desirable, eligibility, "fundDetails", "isFunded", requirements, "techDescription", category, "selectedApplicationId", deadline, duration, "proposalFor") FROM stdin;
cm7c6n7nw002rci0uymzv0z8p	Quantitative finance data analytics and machine learning in finance 	Internship	\N	{"Quantitative Finance","Machine Learning","Data Analysis","Financial Modeling","AI in Finance"}	OPEN	\N	\N	\N	2025-02-19 17:24:01.29	cm7buwrcr001rci0u6t0vdses	STUDENT_PROPOSAL	2025-02-19 17:24:01.29	\N	\N	\N	f	\N	This project explores the application of machine learning techniques to financial data analysis. It involves developing predictive models for asset pricing, risk management, and algorithmic trading. The project will use historical market data, statistical methods, and AI-driven techniques such as deep learning, reinforcement learning, and natural language processing for sentiment analysis. The goal is to enhance decision-making in finance through advanced data analytics.	PROJECT	\N	2025-07-25 00:00:00	\N	Professor
cm9ik6rie00b2d5abql2ezhie	Related Physical Metallurgy,Mechanical Metallurgy,Computational Metallurgy with the Application of AI/ML.	Internship	\N	{"vnit nagpur metallurgy"}	OPEN	\N	\N	\N	2025-04-15 13:49:10.213	cm9ejbjqx008kd5abyfe6ey4h	STUDENT_PROPOSAL	2025-04-15 13:49:10.213	\N	\N	\N	f	\N	TECHNICAL SKILLS ÔÇó Material Analysis: Phase Changes, Material Testing in the Iron-Carbon system, Theory and Technology of Heat Treatment ÔÇó Polymeric Material Synthesis and Processing & Ceramic Materials & Computational Material (Basics) ÔÇó Mechanical Testing: Hardness testing (Rockwell, Rockwell Superficial, Vickers), Impact Testing, Fatigue and Creep Testing, Tensile Testing. ÔÇó Mineral Processing: Jaw Crusher, Roll Crusher, Planetary Ball Mill, Hydro cyclone, Froth flotation ÔÇó Metallographic Sample Preparation: Polishing, Cloth Polishing, Etching, Grinding	PROJECT	\N	2025-04-30 00:00:00	\N	Professor
cm8htlqvq000q86v8fhnxzcg2	Statistics 	Internship	\N	{Probability,Statistics,"Real-world Applications","Data Analysis","Statistical Modeling"}	OPEN	\N	\N	\N	2025-03-20 20:45:17.27	cm8hq3hta000j86v8pfx6miy3	STUDENT_PROPOSAL	2025-03-20 20:45:17.27	\N	\N	\N	t	\N	I am highly interested in probability and statistics, and I want to explore its theoretical foundation as well as its practical applications. Through this project, I aim to deepen my understanding of key statistical concept and their role in solving real-world problems.\nThe Project will focus on applying probability and statistics methods to real-life datasets, analyzing trends, making predictions and deriving meaningful insights. Possible areas of application include finance, healthcare, and social sciences, where statistical models play a crucial role in decision-making.\nBy working on this project, I hope to enhance my analytical skills, gain some experience in statistical tools and contribute to meaningful research in this field.	PROJECT	\N	2025-05-10 00:00:00	\N	Professor
cm94h6y6i0094qkvpij3y3h14	Quantitative Finance, the use of Machine Learning in Finance and Data Analytics	Internship	\N	{"Quantitative Finance","use of Machine Learning in Finance","Data Analytics"}	OPEN	\N	\N	\N	2025-04-05 17:16:33.546	cm91modb9003mqkvpqdw730kg	STUDENT_PROPOSAL	2025-04-05 17:16:33.546	\N	\N	\N	f	\N	Quantitative Finance leverages mathematical and statistical models to analyze financial markets and optimize investment strategies. Machine Learning and Data Analytics enhance this by enabling predictive insights and data-driven decision-making from large-scale financial data.	PROJECT	\N	2025-05-10 00:00:00	\N	Professor
cm8we6ppc001dqkvpihqhfswb	Data-Driven Machine Learning Approaches for Predicting Extreme Weather Events in Complex Terrains	Project	\N	{"Machine Learning","Data Science","Statistical Modeling","Extreme Weather Prediction"}	ONGOING	\N	\N	\N	2025-03-31 01:30:14.303	cm8wde7500018qkvphzfy1u1c	STUDENT_PROPOSAL	2025-04-11 06:06:01.949	\N	\N	\N	f	\N	This research focuses on developing machine learning and statistical modeling techniques to predict extreme weather events like cloudbursts in the Northwest Himalayas by integrating satellite data, rain gauge measurements. By combining climate data modeling, and AI-driven optimization, the study aims to enhance early warning systems and provide actionable insights for disaster preparedness.	PROJECT	cm92c0f0s003sqkvps378xnuh	2025-04-20 00:00:00	\N	Professor
cm9cenkgc004jd5abbsi7nnhe	Data Analytics 	Internship	\N	{IITM}	ONGOING	\N	\N	\N	2025-04-11 06:27:39.468	cm9bgi9km0011d5abtwvlfjy8	STUDENT_PROPOSAL	2025-04-11 06:53:59.482	\N	\N	\N	t	\N	Summer internship\n	PROJECT	cm9cepeoa0053d5ab37zno2tu	2025-05-30 00:00:00	\N	Professor
cm8o3t054000iqkvp8ct19zqx	Statistical Data Analysis	Project	\N	{}	ONGOING	\N	\N	\N	2025-03-25 06:17:29.078	cm8ilujfa001586v8yi68ke17	STUDENT_PROPOSAL	2025-04-11 07:11:16.544	\N	\N	\N	f	\N	I want to achieve success in my research with a background in mathematics and statistics, passionate about the field of Data Science through innovative applications of machine learning and statistical techniques. I am currently seeking opportunities to further my research in Data Science field.	PROJECT	cm9ccoqo60014d5abej06efhd	2025-04-30 00:00:00	\N	Professor
cm9l8a3df00d3d5ab4jj9otbn	Applied Probability and Statistics	Internship	\N	{Probability,Statistics}	ONGOING	\N	\N	\N	2025-04-17 10:39:08.691	cm9l6dk1u00ckd5aby5ydgsy0	STUDENT_PROPOSAL	2025-04-17 17:09:24.404	\N	\N	\N	f	\N	I am eager to contribute to projects involving stochastic processes, Bayesian modeling, experimental design, or predictive analytics while gaining hands-on experience in applied research and data-driven problem-solving.	PROJECT	cm9lm3b6900did5abh07df5u9	2025-04-30 00:00:00	\N	Professor
cm7eo331z003kci0uome0aeko	Data analysis for any real-time application.	Internship	\N	{"Data analysis",Python}	ONGOING	\N	\N	\N	2025-02-21 11:07:47.638	\N	STUDENT_PROPOSAL	2025-04-05 11:59:54.941	\N	\N	\N	f	\N	I am looking for an internship in data analysis .	PROJECT	cm92eytwz004fqkvp7x6i0tow	2025-04-30 00:00:00	\N	Professor
\.


--
-- Data for Name: Publisher; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."Publisher" (id, email, name) FROM stdin;
\.


--
-- Data for Name: ResearchHighlight; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."ResearchHighlight" (id, title, status, "studentId") FROM stdin;
\.


--
-- Data for Name: ResearchInterest; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."ResearchInterest" (id, title, description, "professorId", "imageUrl") FROM stdin;
cm99vramq00ciqkvpt9864y25	Spatiotemporal Modeling of Extremes in Environmental Data	I am interested in developing statistical methods for modeling extreme environmental event; such as extreme rainfall, heatwaves, and floods across space and time. My work combines tools from univariate and multivariate extreme value theory with modern spatiotemporal modeling techniques to account for both spatial dependence and temporal dynamics. I focus on incorporating non-stationarity through covariate-driven models, enabling improved risk assessment under changing climate conditions. I also explore scalable Bayesian methods, including Gaussian Markov random fields, to efficiently handle large environmental datasets and provide uncertainty quantification in predictions of rare but high-impact events. 	cm99u7rb800c4qkvpqgrj7f1y	{https://res.cloudinary.com/dhpxf86op/image/upload/v1744200110/uploads/clzzs1bcfvhbfmo253f8.png}
cmaf0vx5u003hs0e7jac8m06y	Climate change, Indian monsoon rainfall, Statistical data analysis 	My research integrates statistical modeling with climate science to advance our understanding of environmental changes and their prediction. I have also contributed to impactful studies on the spread of infectious diseases, including COVID-19, leveraging social networks to analyze and track its trajectory in India. A key focus of my work is the detection and prediction of extreme weather events, such as rainfall extremes and floods, with a particular emphasis on the Northwest Himalaya region. By combining data-driven insights with interdisciplinary approaches, I aim to address pressing global challenges in climate science and public health.\n	cm7bnt2gb000cci0ufm0bc3ji	{https://res.cloudinary.com/dhpxf86op/image/upload/v1740047991/uploads/gvoidkrmk4tza7j7qzci.png,https://res.cloudinary.com/dhpxf86op/image/upload/v1740047991/uploads/sizjanfzniwzhqlzqvfw.png}
\.


--
-- Data for Name: Student; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."Student" (id, email, "imageUrl", "createdAt", "updatedAt", password, course, experience, "fullName", location, "phoneNumber", university, "superAdminId", "idCard", skills) FROM stdin;
cm96vlh29009kqkvppassn8ds	dharmendrapal5011@gmail.com	https://res.cloudinary.com/dhpxf86op/image/upload/v1744020718/aczsmmzkikwuemnvqucy.jpg	2025-04-07 09:35:18.177	2025-04-07 10:11:58.843	$2b$10$p68dmGS5.epNTGqWa10QE.FySTmnrf5Dx0yUJzpRT6SicFMy8FPyS	M.SC (Mathematics and Scientific Computing)	\N	DHARMENDRA PAL	India	8630418456	Nit Hamirpur	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1744018517/yuytu3t3egslx4ehtgaa.jpg	{"Languages-C Programing, Python Programing , SQL","Course work- Ordinary Differential Equation, Linear Algebra, Probability and Statistics, Optimization Techniques, Database Management System"}
cm9bgi9km0011d5abtwvlfjy8	ayushkumar23@iiserb.ac.in	https://res.cloudinary.com/dhpxf86op/image/upload/v1744351856/zpnbqgrukjqds8nqfy6p.jpg	2025-04-10 14:31:45.142	2025-04-11 06:10:56.726	$2b$10$rjjqT7AtNvW49IDsyR83/.ZemjpsfwXIIyUN5CKBQnQNazH4zVCt2	Bs-Ms	\N	Ayush Kumar	Indian	\N	Indian Institute of Science Education and Research 	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1744295504/wbp2raixygf0isjyo6af.jpg	{}
cm9ejbjqx008kd5abyfe6ey4h	myselfnavneetsingh@gmail.com	https://res.cloudinary.com/dhpxf86op/image/upload/v1744529795/xumq7qjz3xsglki8caxz.jpg	2025-04-12 18:13:49.113	2025-04-13 07:36:36.268	$2b$10$8JdSQOyrXhmQdfgcOT8ToO8p35uF4ecLyZ64Z2SsqhRaZVZjRJQGu	Metallurgical and Materials Engineering 	­ƒÄ¡ In Aarohi 2024 Core Team :-Helped plan and execute VNITÔÇÖs biggest cultural fest.  Managed artist hospitality/logistics/tickets (Reception Commitie Head).  Worked under pressure, learned event management hands-on.	Navneet Kumar	India	7292875750	Visvesvaraya National Institute Of Technology	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1744481628/ea1ytl3amfcgdzatxkym.jpg	{"TECHNICAL SKILLS ÔÇó Material Analysis: Phase Changes, Material Testing in the Iron-Carbon system, Theory and Technology of Heat Treatment ÔÇó Polymeric Material Synthesis and Processing & Ceramic Materials & Computational Material (Basics) ÔÇó Mechanical Testing: Hardness testing (Rockwell, Rockwell Superficial, Vickers), Impact Testing, Fatigue and Creep Testing, Tensile Testing. ÔÇó Mineral Processing: Jaw Crusher, Roll Crusher, Planetary Ball Mill, Hydro cyclone, Froth flotation ÔÇó Metallographic Sample Preparation: Polishing, Cloth Polishing, Etching, Grinding","COMPUTATIONAL SKILLS ÔÇó Programming: C, C++, python, JavaScript ÔÇó Development: HTML, CSS ÔÇó Software &Tools: MATLAB, ANSYS (basics), AutoCAD, MS-Office"}
cm9dsgjaa007rd5ab7xsw66ch	shreeyansh764@gmail.com		2025-04-12 05:41:52.162	2025-04-13 06:14:31.716	$2b$10$ctcHpTCDhrlO8O2W9K6H7OLqu0ZhT0CdAfqWva492a0o8oaaMbSmy	Bachelor of technology 	Data science Intern, Cypherbyte Technologies 	Shreeyansh Agarwal	India	8769949326	Rajasthan Technical University 	\N		{"Data Analytics ",Python,"Power BI ","Microsoft SQL","Microsoft Excel","Jupyter notebook ",HTML,"Marketing ","Operations Management"}
cm9l6dk1u00ckd5aby5ydgsy0	debapriya_20221039@students.iisertirupati.ac.in	https://res.cloudinary.com/dhpxf86op/image/upload/v1744963512/gpwqhi3rv9atgnzswebr.jpg	2025-04-17 09:45:51.043	2025-04-18 08:05:13.248	$2b$10$le/RPvdd5XnGLF89/KHTEO3xF2MSWJw/oFcC8JzIDjT3jAmt.i.32	BSMS	Done Reading projects in Lie groups , Number Theory and Statistics	Debapriya pramanik	India	8250365624	IISER Tirupati	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1744883150/t7ajlsa7eaggxqpmbcdy.jpg	{"Python and Mysql","Sage Maths","Hypothesis Testing","Probability distribution","Regression Analysis"}
cma6k36um000ks0e7ly8lh8sj	mt6200892@iitd.ac.in		2025-05-02 08:52:51.693	2025-05-02 08:52:51.693	$2b$10$uootd9TN4P81XlqtTmtwR.ZBqHoA4R4ZJbIl3I2l6drI.cczLiSTW	Dual Degree - Math and CS	\N	Shivam Jharwal	India	\N	Indian Institute of Technology , Delhi	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1746175971/rknnqz7u714tsonhjgu5.jpg	\N
cma0s8nyq0008s0e7cgmcc49c	katiyarmuskan73@gmail.com	https://res.cloudinary.com/dhpxf86op/image/upload/v1746690936/wjsbossvkgew9qcuxr0p.jpg	2025-04-28 07:54:27.027	2025-05-08 07:55:37.377	$2b$10$hDt4XW.PwHNafw9EMg2BvejSOpUuGNqzR007ECfamMiuF3aWVcRui	MTech(R)	\N	Muskan Katiyar	India	\N	IIT Mandi	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1745826866/ymjy3yi3blljkqaevd55.jpg	{}
cm8ilujfa001586v8yi68ke17	kaursarab97@gmail.com	https://res.cloudinary.com/dhpxf86op/image/upload/v1742551574/suinak0uzrq0mgkud3vl.jpg	2025-03-21 09:55:56.758	2025-04-11 05:58:05.341	$2b$10$nYlNO6Xq4eHpQocESmRMAe/LA80biGuYKq/cRXUv9hEXCzkF9Xj2m	Post Graduate Diploma in Statistical mathods and analytics 	Data Science internship at IIT Ropar.	Sarabjit  kaur	India	8437775372	Indian Statistical Institute North East Center 	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1742550956/xvqmodu24xquj6kfmw65.jpg	{"Python ","R ",SQL,"Machine Learning ","Statistical Inference "}
cm9m65mky00emd5aby3uon3zs	mauryashivam.h@gmail.com		2025-04-18 02:27:27.25	2025-04-18 02:27:27.25	$2b$10$.gzWpX129zye00PPzunHeeXWlBa1PnR8DXLsEy7TmqLsEtnymwuIO	B.tech in Metallurgical and Materials Engineering	\N	Shivam Maurya	India	\N	Visvesvaraya National Institute of Technology (VNIT), Nagpur	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1744943246/faxiywhyiqjcvldbbbfx.jpg	\N
cm9dsjn7j007ud5abs3s2irov	LAVISHKATANWER000@GMAIL.COM		2025-04-12 05:44:17.216	2025-04-12 05:44:17.216	$2b$10$wLJGTRzRCOew1I6RNM.vE.9bCkGL8EWf278M2nRvitZcDTfcKyQYq	b tech	\N	Lavishka Tanwer	India	\N	rajasthan technical university	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1744436656/ammds3acgfpdnupoliys.jpg	\N
cma9hinxv0011s0e79yuc9lqf	ujjwalbuilds.spam@gmail.com		2025-05-04 10:04:13.363	2025-05-04 10:04:13.363	$2b$10$jLDh7ZIDnSt.IKEfb3419.oA/c3GPempuukYb5OurnI6GrfkFKiF2	SOFTWARE ENGINEERING	\N	UJJWAL MISHRA	INDIA	\N	DELHI TECHNOLOGICAL UNIVERSITY	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1746353052/xtixc3zqhydsow5fk9cn.png	\N
cmaidrxq7004es0e7mf6w2rjy	s24127@students.iitmandi.ac.in		2025-05-10 15:29:23.071	2025-05-10 15:29:23.071	$2b$10$OVg4dn6IIvm9u/kRKfNIPOy2BfMG/2Of51l8S51J8dRPSOD4z/UQe	M.Tech	\N	Ruhan Das	India	\N	Indian Institute of Technology Mandi	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1746890962/raeqa4i3q0qbnb3wulrb.jpg	\N
cm8y2m96j0027qkvplbl63jlf	pranava.ip.23@nitj.ac.in		2025-04-01 05:41:56.347	2025-04-01 05:41:56.347	$2b$10$tkl015T22Fjjown328SjvOmRw7xirqrPRoiNQnyqhqs0wloJKwpNC	BTech in Industrial And Production Engineering 	\N	Pranav Arora	India	\N	Dr B R Ambedkar National Institute of Technology Jalandhar	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1743486115/qkvfdcphqospf0eyrm6d.jpg	\N
cm8r0njis000xqkvph7uvdoul	vermanitisha43@gmail.com	https://res.cloudinary.com/dhpxf86op/image/upload/v1743059685/hrpu3xrobuh5sfqtcibp.jpg	2025-03-27 07:12:33.941	2025-03-27 07:15:28.568	$2b$10$hbg2hEgjAGOHDK6qJBYWK.HasvGvFTRNmfF27bLjC/efx3HCaf/Uu	Applied mathematics 		Nitisha Verma	India 	6230553955	IIT Mandi 	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1743059553/d9s50qsweintypvaxn99.jpg	{}
cm7buwrcr001rci0u6t0vdses	2023meb1400@iitrpr.ac.in	https://res.cloudinary.com/dhpxf86op/image/upload/v1740040952/kohilcjkn10qwr9uzywk.jpg	2025-02-19 11:55:31.323	2025-02-20 09:15:28.512	$2b$10$/JX9aQH5DtKMg2jseAZlBe0Bbr53AvqE.kjbN0Dm6v1PP/2pIpiBC	Btech mechanical engineering 	stock market price prediction project , Real estate price prediction project ismp website 	Yatin Kataria	India	7626848643	IIT ROPAR	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1739966130/cdx0v9ybzvggyftxu0si.jpg	{"quantitative finance algorithmic trading stock market trading options and futures"}
cm8hq3hta000j86v8pfx6miy3	ms23030@iisermohali.ac.in	https://res.cloudinary.com/dhpxf86op/image/upload/v1742615565/zhmxlnf14hbrcbwrw4zy.jpg	2025-03-20 19:07:06.862	2025-03-22 03:52:45.863	$2b$10$/RsYXkYuBkbpaUR1qmkCfu/vwfpwumrBdRi4RRqraU8NAIg9QHbe2	Mathematics 	I did my Summer Project in real Analysis under Soma maity , winter project on astronomy under Jasjeet Singh bagla , currently doing long term project in Quantum computation under Sadeep kumar Goyal	Anwar  Alam	India 	9430036105	Indian Institute of science education and research Mohali	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1742497626/dusyq6dbogvybakrz8mj.jpg	{"Python ,","Research methodology skills","Problem solving skills"}
cm8siry7c0014qkvp5lpknqs4	udits0531@gmail.com		2025-03-28 08:27:38.856	2025-03-28 08:27:38.856	$2b$10$jrEi0IF3WbmmoNbVCzxydO5FHJuUxwJdZ8VeZg0VgpGWvlMczuEpa	Bachelor of Technology	\N	Udit  Saini	India	\N	Rajiv Gandhi Institute of Petroleum Technology	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1743150458/juhqnd9vn0xyrpz1fgge.jpg	\N
cm8e26tbz005id9loq3ev72ab	adityag.msdsm02@iimamritsar.ac.in	https://res.cloudinary.com/dhpxf86op/image/upload/v1742276315/tdp4ye3mkvaxehsitjwu.jpg	2025-03-18 05:34:32.447	2025-03-18 05:38:35.496	$2b$10$1ZKrTAVqN5lEoSCEMGSu8Oe/tEdw2BQfMxaJSMg2nCxI7TNNpKwRa	MSc Data Science and Management	HR Manager	Aditya  Guleria	India 	8219666482	IIM Amritsar and IIT Ropar	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1742276071/chascmjmm9q41ifsf0wq.jpg	{"power bi , SQL, Python "}
cm8wde7500018qkvphzfy1u1c	pratikintoliya07@gmail.com	https://res.cloudinary.com/dhpxf86op/image/upload/v1743383716/j3u1uoiqgqg4rz1q2hdy.jpg	2025-03-31 01:08:03.877	2025-03-31 01:15:17.077	$2b$10$Elrht47cGNDTQQWWKb97i.26Fp6aycOs8QnxWB2lMUXgqLqXgNpba	B.Tech - EEE	Currently in my last semester working as a research intern under Dr. Sameena Begum in a project " Analysis of Machine Learning to predict Stroke".	Pratik Intoliya	India	8104755219	Manipal Institute of Technology	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1743383283/ji7lyjmlehlog4tdystd.jpg	{"Python ",c++,c,SQL,"Machine Learning","deep Learning","Data Visualisation","Numpy, Pandas, Matplotlib",Tableau}
cm8xzj0v5001oqkvp8xq71nst	sreshthamukherjee2401@gmail.com		2025-04-01 04:15:26.752	2025-04-01 04:17:16.332	$2b$10$E0xj.hoiaNAH.LsY6lnDGeK9uLxiUqjjHPhzzo.MVsYwvwQQbsVCu	Bachelor of Technology 	\N	Sreshtha  Mukherjee	India	\N	Indian Institute of Engineering Science and Technology, Shibpur	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1743480925/awtjp38m6tomxrdgd8e5.jpg	\N
cm8y0x7sd0020qkvp1qmjdekn	pk23mmb0a65@student.nitw.ac.in		2025-04-01 04:54:28.525	2025-04-01 04:54:28.525	$2b$10$v8U6h53B8tMkjBpSFFho.u95MCo/rTmWGgXWYqMEGgw5O34HN3kDe	Metallurgical and Materials Engineering 	\N	Praveen  Kumar	India	\N	NIT WARANGAL 	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1743483267/pot4uvhkv5l8zhn2mjdh.jpg	\N
cm8y11d6n0022qkvpgc5li7vq	kotwalvishal563@gmail.com		2025-04-01 04:57:42.144	2025-04-01 04:57:42.144	$2b$10$PLE8TKwJzOOrj9goYD3NM.gS.d3bQFC2tNfCGt//8G5zKgWyfRpw6	B.tech 	\N	Vishal  Meena	India 	\N	National institute of technology Warangal 	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1743483461/v08aaivsz2hghjc0mtq4.jpg	\N
cm7h7gyrt002pso890fkrwepp	vaish.rahul@gmail.com	https://res.cloudinary.com/dhpxf86op/image/upload/v1743748545/vdzuqebmufxeg3zgork8.jpg	2025-02-23 05:46:00.329	2025-04-04 06:35:45.967	$2b$10$rZ3PLOM7jpSDF8MZ8syVautuf9IlTJO1UXkUs9CPf9nCf67eE6hly	III	I have worked as Research Assistant for one year after my graduation in IIT Delhi	Aaradhya Vaish	India	\N	Banyan Tree School	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1740289559/ydjicwgnk2zixbdm9xtt.jpg	{Programmming}
cm943jk4v005mqkvpishix2za	cv23mmb0a44@student.nitw.ac.in		2025-04-05 10:54:27.247	2025-04-05 10:54:27.247	$2b$10$jJtKLeRlyTdlY7SmAezqiOswljfn31O9HTH8RATwL3rJvjby4CCLq	Bachelor of Technology in METALLURGICAL AND MATERIALS ENGINEERING 	\N	Vamshi C	INDIA	\N	NATIONAL INSTITUTE OF TECHNOLOGY WARANGAL 	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1743850466/c7useeazhqobpnllqzal.jpg	\N
cm8y560rg002cqkvpcl096t4j	atoshighosh81@gmail.com	https://res.cloudinary.com/dhpxf86op/image/upload/v1743490761/gxbuwjgyylimvvzm9mto.jpg	2025-04-01 06:53:17.788	2025-04-01 07:19:00.94	$2b$10$oV6ZWB30rwNRxPGjRqV8yekrFrxKURnrSoKjRyTIAiXRwjH6esKtO	Mechanical Engineering 	1.Research Intern ÔÇô Indian Institute of Technology, Delhi Project: Literature Review Study in the Field of Tribology of Polymer Composites for Bearing Applications Supervisor: Dr. Sujeet Kumar Sinha Duration: Dec 2024 ÔÇô Present  Conducted a literature review on tribology of polymer composites to enhance durability, lightweight design, and wear resistance for bearing applications.  Gained insights into material optimization and its role in improving powertrain efficiency and sustainability in automotive systems.         2. Research Intern ÔÇô Indian Institute of Technology, Guwahati Project: Artificial Neural Networks and Particle Swarm Optimization for Predictive Modeling Supervisor: Dr. Manas Das, Assistant Professor, Department of Mechanical Engineering  Developed AI/ML models for predictive analysis in mechanical systems.  Applied Particle Swarm Optimization (PSO) to improve neural network predictions.       3.Research Intern ÔÇô Indian Institute of Technology, Ropar Project: Experimental Analysis of Overcut, MRR, and Surface Roughness in Wire EDM Supervisor: Dr. Chandrakant Nirala, Assistant Professor, Department of Mechanical Engineering  Conducted experimental research on Wire Electrical Discharge Machining (Wire EDM).  Analyzed the impact of machining parameters on material removal rate (MRR) and surface roughness.        4. Coordinator ÔÇô Sparsh Cultural Fest, SVNIT Surat Organized GujaratÔÇÖs largest cultural festival, managing sponsorships, logistics, and team coordination.   	Atoshi Ghosh	Bangladeshi	9016785945	Sardar Vallabhbhai National Institute of Technology, Surat,Gujarat 	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1743490397/na8w5qhetlnffw1yfrgh.png	{"Soft Skills: Research & Literature Review , Project Management & Team Coordination , Technical Writing & Report Preparation,  Presentation & Public Speaking,  Affiliate Marketing & Digital Content Creation.","Technical Skills : Finite Element Analysis (FEA): ANSYS, ABAQUS (Beginner),  Computational Fluid Dynamics (CFD): COMSOL Multiphysics (Beginner),  CAD & 3D Modeling: Fusion 360, SolidWorks, AutoCAD,   AI & Machine Learning in Engineering: MATLAB (Beginner), Neural Networks, Particle Swarm Optimization,  Tribology & Material Science: Polymers, Composite Materials, Wear Analysis  Manufacturing & Machining: Wire EDM,  Smart Manufacturing, Automation  Product Development & Sustainability: Material Optimization, Lightweight Design"}
cm8y8wp3r002uqkvp4bdcykta	as23mmb0a05@student.nitw.ac.in		2025-04-01 08:38:01.239	2025-04-01 08:38:01.239	$2b$10$RzxXnLcZSBv8bL1Wnl33ienjB0vw8PNM/NButg78IEn1Kn2WKaWhK	B.Tech Metallurgical and Materials Engineering 	\N	Abhijeet  Singh	India 	\N	National Institute of Technology Warangal 	\N		\N
cm91modb9003mqkvpqdw730kg	v31102002s@gmail.com	https://res.cloudinary.com/dhpxf86op/image/upload/v1743872657/xebwycvrrtysahmuzd1w.jpg	2025-04-03 17:26:45.861	2025-04-05 17:04:18.34	$2b$10$sn6mjeF52Eg0F6Y7bv/lUeCQIHNnEZEUUo481UechwLahj6kOxeHG	B.tech	1. Research Consultant at WORLDQUANT BRAIN 2. Technical Indicators using SQL and Tableau 3. Demand Forecasting 4. Winter Internship, NIT Trichy in data analytics	vishal  saraswat	India	9568611115	National Institute of technology, Tiruchirappalli	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1743701205/gyjjxaekvpur9so4qoe7.jpg	{"Tech Stack: Python(NumPy, Pandas, Plotly, SkLearn, Seaborn, Matplotlib), SQL, Flutter, PhP ","Software : Microsoft Office (Word, PowerPoint, Excel) , Tableau , Power BI","Relevent Coursework :Data Analytics, Probability & Statistics, DBMS, Basic & Advance ML"}
cm9b312ai000ed5ab4u4y5ecn	sharmavs9205@gmail.com		2025-04-10 08:14:27.546	2025-04-10 08:14:27.546	$2b$10$y2A0kHRZeuoFpGHyEs3EXuLY/cynGeYgY2H5kq8pvL1/XxL8rFD0u	B.TEch	\N	Vishal Sharma	India	\N	Delhi Technological University	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1744272867/kfmktzta2yxztqsxfiqu.png	\N
cm9i0nho4009rd5ab8w9n89fk	bt23mme072@students.vnit.ac.in	https://res.cloudinary.com/dhpxf86op/image/upload/v1744712630/sxdo68qmutxhzwtitijo.jpg	2025-04-15 04:42:18.292	2025-04-15 10:38:05.971	$2b$10$z5SEjwgbcrObXS2RVt5LE.05PzZsaY9/MUE4EYxzREHHKp2eTQwDu	B.Tech in Metallurgical and Materials Engineering 	Worked as corporate manager in Entrepreneurship Cell VNIT, Nagpur 	Arpit Sahu	India	\N	Visvesvaraya National Institute of Technology, Nagpur 	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1744692137/bu3zdsghoejpqna4wjtw.jpg	{"Coursework ","Metallographic Sample Preparation,  Testing of Materials (Rockwell, Brinell, Vickers Hardness Testing),  Transport Phenomena,  Machine Learning for Materials,  Thermodynamics , Ceramic Materials , Polymeric Materials.","Technical skills ","Programming Languages: C, Python .","Software Tools: MS Excel, MS Word, MS PowerPoint."}
cm9cyvogi0077d5ab6yr4e106	vermaeghraj@gmail.com		2025-04-11 15:53:50.226	2025-04-12 06:30:55.397	$2b$10$2Hh00OLuDjiQ11jSqXW/eOxI/RbLRfkNrU1Yp9BH/1ea8AcDR1bii	Btech in Mechanical Engineering	 Fraternity of Mechanical and Automobile Engineering  Design Intern : Electric Formula student Racing car	Meghraj Verma	India	+91 8209225986	Rajasthan Technical University	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1744386828/kh76fsjp7ok7nbqpeuxx.jpg	{"AUTO CAD, Solidworks, NX CAD, Ansys, Catia, MS Office"}
cm9dwb54t0089d5abo5id54z3	priya.patidar.cs@gmail.com		2025-04-12 07:29:39.006	2025-04-12 07:43:43.65	$2b$10$K5eh7rPzvvphfaphh1AjgO/Zjlj4ky5ucwtUb1DLVItK9oDuoWJiW	Computer Science and Engineering	Machine Learning Intern ÔÇö Developed models using different versions of YOLO for helmet detection.	Priya Patidar	India	\N	Rajasthan Technical University	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1744442978/sbbx49cgsdp8rqt4jbfa.jpg	{"Machine Learning",Python,C++,"Deep Learning",YOLO,"Scikit Learn",""}
cm9avj0p00005d5abcji2laff	imharishnamdev02@gmail.com	https://res.cloudinary.com/dhpxf86op/image/upload/v1744261380/jy6osuhgavjtbhogmm1z.jpg	2025-04-10 04:44:28.356	2025-04-14 15:03:25.439	$2b$10$z1grA07vL4P5NsqsP6FIM.R4IXJDj4IDmEYFwOEzKVaJeRMf2PSkO	M.Sc.	1. Python for Mathematics Problem Solving, organized by IISHLS. 2. Mathematics Training and Talent Search Programme (MTTS) organized by DHSGVV . 3. Introduction to Data Science , organized by Raja College of Arts and Science , Vedhalai	HARISH NAMDEV	INDIA	6269596556	Sant Longowal Institute of Engineering and Technology, Longowal	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1744260267/itddr4tmvmzpw66nopgq.jpg	{"Programming : Python , C and C++","Python for Data Science by NPTEL","R-Software by NPTEL","MS Office (Power Point , Word, Excel)"}
cma9v8juf001ls0e7875uhli4	b23211@students.iitmandi.ac.in		2025-05-04 16:28:16.119	2025-05-04 16:28:16.119	$2b$10$UcBaSZ3VIqi0p9I2bSXwhOYcmugLnPsUvDWGk1TCzZWuJTQV..G.y	Btech in Data Science and Engineering	\N	Kshitish Kumar Behera	India	\N	Indian Institute of Technology Mandi	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1746376095/xmdnvrvrcneufqmpxony.jpg	\N
cm9ydenwg0016adsaltk9rc3u	s23006@students.iitmandi.ac.in	https://res.cloudinary.com/dhpxf86op/image/upload/v1746690675/hxnk7bxdtzg2y9gy6smc.jpg	2025-04-26 15:23:40.288	2025-05-08 07:51:15.693	$2b$10$ancWIep4E6W3n2SFCiFLWeHI4oUQ0ab.lG4.UqI6sHngldQgsyJ8y	M.Tech(R)- Machine Learning 	\N	Gaurav  Verma	India	\N	Indian Institute of Technology Mandi 	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1745681019/n4ifqfaoddabgprzvkts.jpg	{}
cm8ykh11u003aqkvpxkle43wm	ARYANDRACHOUHAN@GMAIL.COM	https://res.cloudinary.com/dhpxf86op/image/upload/v1746771331/ewsbi4euwf5lbv3qwizl.jpg	2025-04-01 14:01:45.618	2025-05-09 06:15:31.595	$2b$10$lsqA0lZHleKb52ygrkCiOuYB6Z1tCCzMXRBWZzkvUq8IQo3kH4i9C	MSc Bed (Innovative)Physics 	\N	ARYANDRA CHOUHAN	India	9468531870	Central University Of Rajasthan, Ajmer 	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1743516104/uwbagnby1eep7vlojqvp.png	{}
cmadyb5tq001xs0e7yluijk27	2021imsst008@curaj.ac.in	https://res.cloudinary.com/dhpxf86op/image/upload/v1746623722/eaztfpxcwrocoo8gvmmv.jpg	2025-05-07 13:05:21.47	2025-05-07 17:22:44.404	$2b$10$OY6GZ.83qhEv9mOddLrAcu1JfcmjMS5DB.mVLf9uQPrX9F0WzQj1i	INTEGRATED MSC STATISTICS	At Kokoro.doctor  as a Data Science Intern Working on Image Classification Project using deep transfer learning-based neural networks utilizing  CNNarchitectures  and Developed an pipeline for Automating the Wall Detection and Real Dimension Extraction from  Architectural Floor plans utilizing Computer Vision Models and Image Processing, also Developed a Feature Engineering Pipeline leveraging Statistical Methods and Improved model  accuracy to by applying Cross Validation and Hyperparameter Tuning for Regression.	DDNS Chandra sekhar	INDIA	7842586596	CENTRAL UNIVERSITY OF RAJASTHAN	\N	https://res.cloudinary.com/dhpxf86op/image/upload/v1746623121/vga1h8jeoxyf196ovafd.jpg	{"Python Programming"," R-Programming,","Machine Learning Algorithms","Matrix Factorization Techniques NMF, SVD","Deep learning for computer vision","Computer Intensive Statistical Algorithms : EM algorithm, MCMC","Time Series  Forecasting"}
\.


--
-- Data for Name: StudentApplication; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."StudentApplication" (id, "projectId", "studentId", name, email, "phoneNumber", description, "createdAt", status, resume) FROM stdin;
\.


--
-- Data for Name: SuperAdmin; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."SuperAdmin" (id, email, password, name, "createdAt", "updatedAt") FROM stdin;
cm8ewrv8n0000rc9ewvufob6g	admin@probestem.com	$2b$10$2LVSybIG1YHWrrQG20DY5er1PLy8154fWd6SLgRJWlZ46aY9kBOZu	Super Admin	2025-03-18 19:50:43.176	2025-03-18 19:51:31.308
\.


--
-- Data for Name: UserAccess; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."UserAccess" (id, "emailId", "fullName", "ipAddress", "accessTime") FROM stdin;
cm4a4c22t00003vh5gb8edf7c	aimodel7303@gmail.com		::1	2024-12-04 16:44:42.245
cm4b1fism00053vh5nf4p9thw	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-05 08:11:11.19
cm4b1y15800063vh5r42q58p8	sarita@iitmandi.ac.in		::1	2024-12-05 08:25:34.784
cm4b261x500093vh5pnulu6ll	directorpng@wasmeinfo.org		::1	2024-12-05 08:31:49.049
cm4b26c0v000a3vh5fpwu64ia	directorpnd@wasmeinfo.org		::1	2024-12-05 08:32:02.143
cm4b3fcp1000b3vh56pbc23v4	sarita@iitmandi.ac.in		::1	2024-12-05 09:07:02.519
cm4b3q7bo000e3vh5w6dejyz9	saritaiitmandi@gmail.com		::1	2024-12-05 09:15:28.788
cm4b5kwvt000r3vh5kc8q5t55	navinsinghrangar@gmail.com		::1	2024-12-05 10:07:21.209
cm4bgoi6l000s3vh5jf5j25d8	saritazad@gmail.com		::ffff:127.0.0.1	2024-12-05 15:18:04.531
cm4bgorzi000t3vh5c0rro8qh	saritazad@gmail.com		::ffff:127.0.0.1	2024-12-05 15:18:17.262
cm4bgp4i6000u3vh5k6asxds8	saritazad@gmail.com		::ffff:127.0.0.1	2024-12-05 15:18:33.486
cm4bgpixb000v3vh51hza2hkr	saritaiitmandi@gmail.com		::ffff:127.0.0.1	2024-12-05 15:18:52.176
cm4bhd7av000w3vh59ix5bwta	saritaazad@gmail.com		::1	2024-12-05 15:37:16.839
cm4bhj2v500103vh5r8a7utld	saritaazad@gmail.com		::1	2024-12-05 15:41:51.041
cm4bhzszw0000ogcj3zit9uij	stemprobe@gmail.com		::ffff:127.0.0.1	2024-12-05 15:54:51.404
cm4bhzy580001ogcj6f09v1uv	stemprobe@gmail.com		::ffff:127.0.0.1	2024-12-05 15:54:58.077
cm4bi05110002ogcj0jcxvesf	stemprobe@gmail.com		::ffff:127.0.0.1	2024-12-05 15:55:06.997
cm4bi3hon0006ogcjhjsg62kn	stemprobe@gmail.com		::1	2024-12-05 15:57:43.366
cm4bi9fzg0007ogcjcfdmq93p	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-05 16:02:21.085
cm4bibxjp0008ogcjup3owwm0	stemprobe@gmail.com		::ffff:127.0.0.1	2024-12-05 16:04:17.173
cm4bippf1000bogcjn4poimmm	sharmabilla1179@gmail.com		::1	2024-12-05 16:14:59.808
cm4bipurs000cogcjrqkq1ll9	sharmabilla1179@gmail.com		::1	2024-12-05 16:15:06.761
cm4bj5p1r000zogcj3ebe8zpl	saritaazad@gmail.com		::1	2024-12-05 16:27:25.826
cm4c91ewb0013ogcjcxwabmmm	plksharma12@gmail.com		::ffff:127.0.0.1	2024-12-06 04:31:56.037
cm4ccjfe30015ogcjvr9na4c1	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-06 06:09:55.356
cm4cckxcu0016ogcjt3rstgtw	sarita@iitmandi.ac.in		::1	2024-12-06 06:11:05.31
cm4ccl4mt0017ogcjvu1gqxow	sarita@iitmandi.ac.in		::1	2024-12-06 06:11:14.741
cm4cd39d10027ogcjr6t1uorj	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-06 06:25:20.662
cm4cd3gam0028ogcjlu3zpmjy	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-06 06:25:29.663
cm4cd45340029ogcjgk4362ee	rahul@iitmandi.ac.in		::1	2024-12-06 06:26:01.791
cm4cd5f09002aogcjxdna0jhy	rahul@iitmandi.ac.in		::1	2024-12-06 06:27:01.304
cm4cd5oan002bogcj5lbpdnt9	rahul@iitmandi.ac.in		::1	2024-12-06 06:27:13.343
cm4cdbiki002cogcjcp2ds2da	rahul@iitmandi.ac.in		::1	2024-12-06 06:31:45.842
cm4cdbk6x002dogcjms0ezeut	rahul@iitmandi.ac.in		::1	2024-12-06 06:31:47.961
cm4ce03qr002eogcj231q0owm	sarita@iitmandi.ac.in		::1	2024-12-06 06:50:53.029
cm4ce0qui002fogcjckzyje7p	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-06 06:51:22.986
cm4ce32ok002gogcj8ts3fnzo	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-06 06:53:11.636
cm4chs1pp002hogcjmqhrfpmp	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-06 08:36:35.606
cm4chtc7s002iogcj4uksknm5	rahul@iitmandi.ac.in		::1	2024-12-06 08:37:35.896
cm4chu1uv002jogcjxvpoyjus	saritaazad@gmai.com		::1	2024-12-06 08:38:09.127
cm4chu30r002kogcjotipholy	saritaazad@gmai.com		::1	2024-12-06 08:38:10.635
cm4chygo3002logcjp3wgm44m	rahul@iitmandi.ac.in		::1	2024-12-06 08:41:34.947
cm4cv9kqa0000i7g0b9szd2ly	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-06 14:54:08.434
cm4cva2yj0001i7g0em5qiglo	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-06 14:54:32.059
cm4cvf2ul000di7g07kgbhuv3	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-06 14:58:25.197
cm4cvf3tw000ei7g0gyqihyp3	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-06 14:58:26.469
cm4cvplz8000gi7g07jaon6e5	rahul@iitmandi.ac.in		::1	2024-12-06 15:06:36.534
cm4cvs84l000ii7g0fta9zv8c	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-06 15:08:38.565
cm4cw74th000oi7g0yhbw6hwi	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-06 15:20:14.103
cm4cwh6sx000si7g06s7x9ezf	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-06 15:28:03.234
cm4cwlfsk000ui7g07rp2eutf	puneet.azad@msit.in		::ffff:127.0.0.1	2024-12-06 15:31:21.524
cm4cwlhel000vi7g0u2tl5an4	puneet.azad@msit.in		::ffff:127.0.0.1	2024-12-06 15:31:23.614
cm4cwllpd000wi7g0yh11kcuv	puneet.azad@msit.in		::ffff:127.0.0.1	2024-12-06 15:31:29.185
cm4cwn3fv000xi7g0s7m5234c	rahul@iitmandi.ac.in		::1	2024-12-06 15:32:38.827
cm4cx60u80010i7g02175yhiv	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-06 15:47:21.906
cm4cxdw600017i7g0jptpwoe3	s23007@students.iitmandi.ac.in		::ffff:127.0.0.1	2024-12-06 15:53:29.097
cm4cxf5y70018i7g0w6y0xmzu	saritaiitmandi@gmail.com		::1	2024-12-06 15:54:28.447
cm4cxirsn0019i7g0s14u29zz	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-06 15:57:16.727
cm4cy3s9z001ki7g0mww1nqj9	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-06 16:13:37.114
cm4cyzix00030i7g0tsiiowbv	saritaazad@gmail.com		::1	2024-12-06 16:38:17.974
cm4cyzome0031i7g0xjkw5euk	saritaazad@gmail.com		::1	2024-12-06 16:38:25.383
cm4cz3odx003ki7g0o26vjvpl	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-06 16:41:31.7
cm4czepzd003ti7g0uh8epl2b	sarita@iitmandi.ac.in		::1	2024-12-06 16:50:06.971
cm4czhq2k003wi7g0iagrqu1m	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-06 16:52:27.067
cm4d078hf003xi7g0uh8fxo9s	aimodel7303@gmail.com		::1	2024-12-06 17:12:17.314
cm4d07f0p003yi7g0qiwmqtf1	aimodel7303@gmail.com		::1	2024-12-06 17:12:25.802
cm4dp2hk7004yi7g026qd5cvd	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-07 04:48:26.175
cm4drusbp0059i7g02pgrii0h	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-07 06:06:25.749
cm4drxx62005ei7g03b14ljv8	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-07 06:08:52.01
cm4dszhr4005hi7g0z1t2y3px	saritaiitmandi@gmail.com		::1	2024-12-07 06:38:04.96
cm4dzahg6005ii7g0zj0mcb7n	sharmabilla1179@gmail.com		::ffff:127.0.0.1	2024-12-07 09:34:35.448
cm4dzapro005ji7g0i507xxk3	sharmabilla1179@gmail.com		::ffff:127.0.0.1	2024-12-07 09:34:46.261
cm4dzbe31005ki7g03muh4itr	ns3410481@gmail.com		::ffff:127.0.0.1	2024-12-07 09:35:17.772
cm4dzbi65005li7g0srouar1d	ns3410481@gmail.com		::ffff:127.0.0.1	2024-12-07 09:35:23.07
cm4dzclci005mi7g0can085i0	stemprobe@gmail.com		::ffff:127.0.0.1	2024-12-07 09:36:13.842
cm4e0bkw3005xi7g0wwtpilwh	plksharma12@gmail.com		::1	2024-12-07 10:03:26.194
cm4e0fbzm0060i7g05j7ep948	plksharma12@gmail.com		::1	2024-12-07 10:06:21.298
cm4e0ru5s0061i7g0yjqvdghx	plksharma12@gmail.com		::1	2024-12-07 10:16:04.72
cm4e2ygpv0065i7g0cseu5js7	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-07 11:17:13.108
cm4e2ylf30066i7g03ilwp9vg	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-07 11:17:19.216
cm4e49vpz006bi7g0fkara1fy	aimodel7303@gmail.com		::ffff:127.0.0.1	2024-12-07 11:54:05.399
cm4e4a1lz006ci7g0p7aja8q7	aimodel7303@gmail.com		::ffff:127.0.0.1	2024-12-07 11:54:13.031
cm4e4atca006di7g00hmgfua8	aimodel7303@gmail.com		::ffff:127.0.0.1	2024-12-07 11:54:48.97
cm4e4avfl006ei7g061584z7m	aimodel7303@gmail.com		::1	2024-12-07 11:54:51.681
cm4e4ax8w006fi7g0avd8r8mo	aimodel7303@gmail.com		::1	2024-12-07 11:54:54.032
cm4e4tiov00026yklwd8vqiht	ns3410481@gmail.com		::1	2024-12-07 12:09:21.632
cm4e4uhfw00036yklgmdo3x9e	aimodel7303@gmail.com		::1	2024-12-07 12:10:06.667
cm4e4v25o00046yklq596yxfw	stemprobe@gmail.com		::1	2024-12-07 12:10:33.516
cm4e4z0er00086ykl1x9fmehy	webdevsec108@gmail.com		::1	2024-12-07 12:13:37.875
cm4e55u90000b6ykl90pm4n9v	aimodel7303@gmail.com		::ffff:127.0.0.1	2024-12-07 12:18:56.484
cm4e56p10000d6yklb8rl5hat	i22shashankg@iimidr.ac.in		::1	2024-12-07 12:19:36.373
cm4e58icv000m6ykl6fyt5zh7	yourwebsolutionss@gmail.com		::1	2024-12-07 12:21:01.039
cm4e5h683000p6yklwygmqye0	justin@yourwebsolutionss.com		::ffff:127.0.0.1	2024-12-07 12:27:45.219
cm4e5hazw000q6ykljmwsrfjs	justin@yourwebsolutionss.com		::ffff:127.0.0.1	2024-12-07 12:27:51.404
cm4e646lm000u6yklkps09djy	rahul@iitmandi.ac.in		::1	2024-12-07 12:45:38.781
cm4e64dun000v6ykl43webqan	rahul@iitmandi.ac.in		::1	2024-12-07 12:45:48.191
cm4e91xkf001x6ykl067c62y5	arlinarang@gmail.com		::1	2024-12-07 14:07:52.623
cm4eamvjx00206ykljsvz0s4n	sarita@iitmandi.ac.in		::1	2024-12-07 14:52:09.391
cm4ecwqzo00216yklm2nw6v2k	sarita@iitmandi.ac.in		::1	2024-12-07 15:55:49.268
cm4ed75ho00226yklgpbf2o0i	rahul@iitmandi.ac.in		::1	2024-12-07 16:03:54.621
cm4el9oz700336ykl5igfsf1a	tarush.narang1000@gmail.com		::ffff:127.0.0.1	2024-12-07 19:49:50.131
cm4ers0zd00346yklkpfzbi80	stemprobe@gmail.com		::1	2024-12-07 22:52:03.158
cm4fbms3h00356yklfcbmjkzf	rahul@iitmani.ac.in		::ffff:127.0.0.1	2024-12-08 08:07:50.681
cm4fbmu4z00366yklt575kxi4	rahul@iitmani.ac.in		::ffff:127.0.0.1	2024-12-08 08:07:53.363
cm4fbn8qy00376ykl31ivg3yj	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-08 08:08:12.298
cm4fboi0s00386ykl87c862fw	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-08 08:09:10.972
cm4fk22u1003e6yklt3xagnty	ns3410481@gmail.com		::1	2024-12-08 12:03:41.38
cm4gljz7t003m6yklso4k319q	sarita@iitmandi.ac.in		::1	2024-12-09 05:33:22.281
cm4glrao500446ykl37w15qq2	rahul@iitmandi.ac.in		::1	2024-12-09 05:39:03.69
cm4gmfzgf004a6yklm0vuc4vh	saritaiitmandi@gmail.com		::ffff:127.0.0.1	2024-12-09 05:58:15.6
cm4gmgzld004b6ykldvnvvzad	saritaiitmandi@gmail.com		::ffff:127.0.0.1	2024-12-09 05:59:02.449
cm4gmhc4i004c6ykl953ebc1p	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-09 05:59:18.69
cm4gn17vh004d6yklydindjbz	vanshkodesia@gmail.com		::ffff:127.0.0.1	2024-12-09 06:14:46.288
cm4gohrsi004h6ykl69sed8zh	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-09 06:55:38.212
cm4gsj488007o6yklpxfnygrw	sharrysinghmusic@gmail.com		::1	2024-12-09 08:48:39.465
cm4h17aap009i6ykl0djzo6ls	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-09 12:51:23.973
cm4h1pd8g009n6yklfewz9ypi	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-09 13:05:27.601
cm4h53ibt009o6ykl4ku3yjjz	rahul@iitmandi.ac.in		::1	2024-12-09 14:40:26.227
cm4i6kxca0005bek416r69m24	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-10 08:09:44.628
cm4i6qf3r000gbek4yoklr67v	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-10 08:14:00.95
cm4i6tiyp000hbek49bwhox3y	rahul@iitmandi.ac.in		::1	2024-12-10 08:16:25.905
cm4i6un3o000nbek418jxzaqx	sarita@iitmandi.ac.in		::1	2024-12-10 08:17:17.94
cm4i75ifh0014bek4t8fju92c	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-10 08:25:45.075
cm4i7fux3001fbek4rqjf8uu6	maitinkishan@gmail.com		::1	2024-12-10 08:33:47.832
cm4i7gosy0024bek4g6g08rda	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-10 08:34:26.579
cm4i7moi60025bek49wgojqix	maitinkishan@gmail.com		::ffff:127.0.0.1	2024-12-10 08:39:06.109
cm4i7y7no0027bek4djkd0ect	saritaaza@gmail.com		::ffff:127.0.0.1	2024-12-10 08:48:04.147
cm4i7yhi80028bek4arl57b3e	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-10 08:48:16.929
cm4i7z2ni0029bek4i7268lps	saritaazad@gmail.com		::1	2024-12-10 08:48:44.333
cm4i813if002abek4mt8iebk5	sharmabilla1179@gmail.com		::ffff:127.0.0.1	2024-12-10 08:50:18.759
cm4i81uvm002bbek4vtzx0f1f	ns3410481@gmail.com		::ffff:127.0.0.1	2024-12-10 08:50:54.226
cm4i8bya7002fbek4tkq79wzy	saritaazad@gmail.com		::1	2024-12-10 08:58:45.184
cm4i8pc3v002pbek4cg3c8g1d	aimodel7303@gmail.com		::ffff:127.0.0.1	2024-12-10 09:09:09.627
cm4i8qfjv002qbek4vvvoqso8	maitinkishan@gmail.com		::ffff:127.0.0.1	2024-12-10 09:10:00.763
cm4i8suzw003fbek4fb20jlqk	sarita@iitmandi.ac.in		::1	2024-12-10 09:11:54.092
cm4i8uwf0003kbek4h9ubg4u7	aimodel7303@gmail.com		::1	2024-12-10 09:13:29.244
cm4i8vbsc003lbek4l9mbozyf	maitinkishan@gmail.com		::ffff:127.0.0.1	2024-12-10 09:13:49.164
cm4i96on8003qbek4vksm9ou6	saritaazad@gmail.com		::1	2024-12-10 09:22:39.029
cm4i985o9004fbek4cd4g9hma	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-10 09:23:47.77
cm4i99k3n004kbek4qod94njd	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-10 09:24:53.123
cm4i9dy29004lbek4qs25dskm	aimodel7303@gmail.com		::1	2024-12-10 09:28:17.825
cm4i9g0lz004obek459b40xk6	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-10 09:29:54.455
cm4i9gfao004pbek4fo352mwv	aimodel7303@gmail.com		::ffff:127.0.0.1	2024-12-10 09:30:13.488
cm4i9hywb004ubek4dw87zkk6	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-10 09:31:25.546
cm4if678z0051bek4hf7zx52b	saritaazad@gmail.com		::1	2024-12-10 12:10:14.164
cm4if8cba0052bek4x0o3gnmg	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-10 12:11:54.07
cm4if8hlm0053bek45ao7vbyf	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-10 12:12:00.922
cm4ifbvg7005fbek4r4gom0qz	sarita@iitmandi.ac.in		::1	2024-12-10 12:14:38.839
cm4iioovj005gbek48p8d5wlu	maitinkishan@gmail.com		::1	2024-12-10 13:48:35.679
cm4iosp3d005hbek4a4leczk1	rahul@iitmandi.ac.in		::1	2024-12-10 16:39:40.27
cm4ioy92j005nbek4bic3zrz7	sarita@iitmandi.ac.in		::1	2024-12-10 16:43:59.466
cm4jjbixe006abek4l3yzqxs2	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-11 06:54:07.219
cm4jjtnnp006bbek4yn70gif4	saritaiitmandi@gmail.com		::1	2024-12-11 07:08:13.174
cm4jjvejs006cbek4keg7kgav	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-11 07:09:34.696
cm4jk1nt1008dbek4tss93nkn	aimodel7303@gmail.com		::ffff:127.0.0.1	2024-12-11 07:14:26.613
cm4jk6th800ajbek4u4s1i7q2	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-11 07:18:27.26
cm4jk7v8400bkbek4s8au9fta	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-11 07:19:16.18
cm4jk96id00bpbek4um3l40ki	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-11 07:20:17.441
cm4jka3yh00bqbek4tysrnwet	maitinkishan@gmail.com		::1	2024-12-11 07:21:00.809
cm4jkapl000brbek42rarejuq	aimodel7303@gmail.com		::1	2024-12-11 07:21:28.836
cm4jkcm0700bsbek4ea36ofat	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-11 07:22:57.511
cm4jkemq000bzbek49ulzru1a	maitinkishan@gmail.com		::ffff:127.0.0.1	2024-12-11 07:24:31.75
cm4l6et1m00c5bek4gv3rmm63	stemprobe@gmail.com		::1	2024-12-12 10:28:17.629
cm4l6f04h00c6bek4b0xqtxd8	stemprobe@gmail.com		::1	2024-12-12 10:28:26.849
cm4l6f20600c7bek46arlwit8	stemprobe@gmail.com		::1	2024-12-12 10:28:29.286
cm4l6j03900c8bek4ho5iplmd	stemprobe@gmail.com		::ffff:127.0.0.1	2024-12-12 10:31:33.429
cm4l6lait00c9bek4aryncmyu	maitinkishan@gmail.com		::1	2024-12-12 10:33:20.246
cm4l6m6wd00cbbek4tuqt7zor	aimodel7303@gmail.com		::ffff:127.0.0.1	2024-12-12 10:34:02.221
cm4l70fcc00cxbek4flujag9p	maitinkishan@gmail.com		::ffff:127.0.0.1	2024-12-12 10:45:06.332
cm4lha8do0000ytbwwk4mwd8w	sarita@iitmandi.ac.in		::1	2024-12-12 15:32:40.032
cm4lhb20a0001ytbwoxkb68kp	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-12 15:33:18.442
cm4lhdpg20007ytbwwg2zd2vj	sarita@iitmandi.ac.in		::1	2024-12-12 15:35:22.13
cm4lhqpa5000wytbwxv5i1tzu	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-12 15:45:28.429
cm4lhvhp90019ytbw1sxcjwrb	sarita@iitmandi.ac.in		::1	2024-12-12 15:49:11.901
cm4li623k001iytbwn54thgkk	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-12 15:57:24.882
cm4li7n5h001mytbw8l4zsxv5	saritazad@gmail.com		::ffff:127.0.0.1	2024-12-12 15:58:38.837
cm4li7w49001nytbwd9k2j12t	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-12 15:58:50.458
cm4li9vr4001rytbwnldab3zn	saritaaza@gmail.com		::1	2024-12-12 16:00:23.295
cm4lia2w5001sytbwwtxzkhw9	saritaazad@gmail.com		::1	2024-12-12 16:00:32.55
cm4mbejjy002sytbw6fhx630h	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-13 05:35:49.472
cm4mbekcx002tytbwle1joh3z	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-13 05:35:50.673
cm4mbevhr002uytbwzcxglyku	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-13 05:36:05.102
cm4mbf48j002vytbw6q6mlgpa	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-13 05:36:16.436
cm4mlzhgs002wytbwli60ew7i	maitinkishan@gmail.com		::1	2024-12-13 10:32:02.834
cm4mlzrzh002xytbw4rc1391x	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-13 10:32:16.493
cm4mm1a5z0033ytbwxv4z4ov6	maitinkishan@gmail.com		::1	2024-12-13 10:33:26.71
cm4mm6idv003qytbwnt63ck96	aimodel7303@gmail.com		::1	2024-12-13 10:37:30.628
cm4mmcj4c003zytbwcb2eh4bx	sarita@iitmandi.ac.in		::1	2024-12-13 10:42:11.532
cm4o1ibs4004kytbwnimx0791	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-14 10:34:22.33
cm4o1ogrp004sytbwweu16ngx	sarita@iitmandi.ac.in		::1	2024-12-14 10:39:08.773
cm4o1ra690056ytbwdkzylgjo	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-14 10:41:20.177
cm4obmibt0057ytbw18mzrkk9	aimodel7303@gmail.com		::ffff:127.0.0.1	2024-12-14 15:17:33.622
cm4tmz9o9005cytbwms2augdj	sarita@iitmandi.ac.in		::1	2024-12-18 08:34:15.535
cm4u2fhl60000rr9n4eqfe228	aimodel7303@gmail.com		::1	2024-12-18 15:46:46.593
cm4u2o7n00008rr9n769mg1yz	rahul@iitmandi.ac.in		::1	2024-12-18 15:53:33.599
cm4u2pdk1000err9n6cp5d03f	sarita@iitmandi.ac.in		::1	2024-12-18 15:54:27.937
cm4u2qkn9000frr9nnml6vpbl	puneet.azad@msit.in		::1	2024-12-18 15:55:23.781
cm4u2rs0y000grr9nkwlfe0pl	puneet.azad@msit.in		::ffff:127.0.0.1	2024-12-18 15:56:20.002
cm4u2svr7000hrr9nh99chr4w	puneet.azad@msit.in		::ffff:127.0.0.1	2024-12-18 15:57:11.491
cm4u2xea9000krr9ny3irmkkx	puneet.azad@msit.in		::ffff:127.0.0.1	2024-12-18 16:00:42.13
cm4u3vgky000lrr9nfnkyo72d	puneet.azad@msit.in		::ffff:127.0.0.1	2024-12-18 16:27:11.393
cm4u437iy000mrr9n6jgumf6b	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-18 16:33:12.909
cm4u44x4n000nrr9nc924j9gd	aimodel7303@gmail.com		::1	2024-12-18 16:34:32.758
cm4u454ps000orr9nyp5gmii7	aimodel7303@gmail.com		::1	2024-12-18 16:34:42.592
cm4u48ve9000prr9nssbr6l4z	vanshkodesia@gmail.com		::ffff:127.0.0.1	2024-12-18 16:37:37.137
cm4u49dls000qrr9nc9waezb2	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-18 16:38:00.735
cm4u4a2ed000rrr9nuhgdncma	vanshkodesia@gmail.com		::ffff:127.0.0.1	2024-12-18 16:38:32.855
cm4u4e5uo000srr9ndcifa9mu	rahul@iitmandi.ac.in		::1	2024-12-18 16:41:43.968
cm4u4f6py000trr9nipi7yplt	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-18 16:42:31.75
cm4u4h2ry000urr9nb3ochyw2	aimodel7303@gmail.com		::ffff:127.0.0.1	2024-12-18 16:43:59.938
cm4u4lsc3000vrr9nk33rpm3y	saritaazad@gmail.com		::1	2024-12-18 16:47:39.698
cm4u5jh0f0026rr9nzf69cgqw	ankursuri@gmail.com		::1	2024-12-18 17:13:51.311
cm4u5jmak0027rr9nibps2lx6	ankursuri@gmail.com		::1	2024-12-18 17:13:58.173
cm4u5k1eq0028rr9n99anyhjn	ankursuri@gmail.com		::1	2024-12-18 17:14:17.762
cm4u5k42e0029rr9nh22q97kn	ankursuri@gmail.com		::1	2024-12-18 17:14:21.206
cm4u5k8my002arr9ngyrjyj1k	ankursuri@gmail.com		::1	2024-12-18 17:14:27.131
cm4u5kfcp002brr9n03gyw9fp	ankursuri@gmail.com		::1	2024-12-18 17:14:35.833
cm4u5kgk4002crr9n7et19gx7	ankursuri@gmail.com		::1	2024-12-18 17:14:37.397
cm4u5khx4002drr9nqfv2dj1t	ankursuri@gmail.com		::1	2024-12-18 17:14:39.16
cm4u5kmgo002err9n0b9capap	ankursuri@gmail.com		::1	2024-12-18 17:14:45.048
cm4u5ua6y0034rr9n95aw0yf9	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-18 17:22:15.691
cm4u5x2b9003crr9nrzb3r7dq	ankursuri@gmail.com		::ffff:127.0.0.1	2024-12-18 17:24:25.462
cm4u5zb920045rr9n0xzj9o5s	ankursuri@gmail.com		::ffff:127.0.0.1	2024-12-18 17:26:10.358
cm4u64ucd004crr9naveyd2v7	rahul@iitmandi.ac.in		::1	2024-12-18 17:30:28.368
cm4u6c540004trr9nkhnlf8ne	saritaiitmandi@gmail.com		::1	2024-12-18 17:36:08.915
cm4u6cc50004urr9n3orfpsxj	saritaiitmandi@gmail.com		::1	2024-12-18 17:36:18.037
cm4u6cll1004vrr9nxkx27bnk	saritaiitmandi@gmail.com		::ffff:127.0.0.1	2024-12-18 17:36:30.277
cm4u6ed79004xrr9nd0881xmo	saritaiitmandi@gmail.com		::ffff:127.0.0.1	2024-12-18 17:37:52.725
cm4u6ghpz004zrr9n43496e9h	saritaiitmandi@gmail.com		::1	2024-12-18 17:39:31.895
cm4u6gkwq0050rr9nef3b8ywn	saritaiitmandi@gmail.com		::1	2024-12-18 17:39:36.027
cm4u6k98y0059rr9n9nclfzwg	sarita@iitmandi.ac.in		::1	2024-12-18 17:42:27.525
cm4u6m87f005arr9nkuwvgt7n	rahul@iitmandi.ac.in		::1	2024-12-18 17:43:59.499
cm4wdidc50001ir7zdrf15fej	ankursuri@gmail.com		::1	2024-12-20 06:32:29.189
cm4wdsi8m0004ir7zy2zscoqc	ankursuri@gmail.com		::1	2024-12-20 06:40:22.087
cm4wo2jgi0000148e4zba0xpl	aimodel7303@gmail.com		::ffff:127.0.0.1	2024-12-20 11:28:06.403
cm4wqmqkt0009148ezk2day00	rahul@iitmandi.ac.in		::1	2024-12-20 12:39:47.967
cm4wrdtfi000a148ewk5mso7e	sarita@iitmandi.ac.in		::1	2024-12-20 13:00:51.374
cm4wrdygy000b148e5x3uvwag	sarita@iitmandi.ac.in		::1	2024-12-20 13:00:57.922
cm4wrql97000c148e0ngb4rhp	vanshkodesia@gmail.com		::1	2024-12-20 13:10:47.308
cm4wrsd0q000d148el1vlvzj0	vanshkodesia@gmail.com		::ffff:127.0.0.1	2024-12-20 13:12:09.962
cm4wrtfbr000e148ew9hf44x6	saritaazad@gmail.com		::1	2024-12-20 13:12:59.607
cm4ws4lei0014148esib8xbca	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-20 13:21:40.672
cm4wsqz930015148e1fvwgxly	sarita@iitmandi.ac.in		::1	2024-12-20 13:39:05.056
cm4wsxhby001a148equjj85ca	ankursuri@gmail.com		::1	2024-12-20 13:44:08.433
cm4wt0ifd001f148ebnoy86sf	rahul@iitmandi.ac.in		::1	2024-12-20 13:46:29.833
cm4wt0mp0001g148eyk1nuhfk	rahul@iitmandi.ac.in		::1	2024-12-20 13:46:35.365
cm4wt91kl001h148e1snq26ov	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-20 13:53:07.878
cm4wux3nw0025148ejq98c0fo	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-20 14:39:49.949
cm4wv1exp002h148epqriuyvk	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-20 14:43:11.196
cm4wvudeq0034148e1wt7lu0t	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-20 15:05:42.226
cm4wvwlov0039148e7i7o2nwp	rahul@iitmandi.ac.in		::1	2024-12-20 15:07:26.287
cm4wvwojv003a148e0rljeas4	rahul@iitmandi.ac.in		::1	2024-12-20 15:07:29.996
cm4ww0ixy003b148epyx5pvx4	saritaiitmandi@gmail.com		::1	2024-12-20 15:10:29.35
cm4wxcv8e004i148eegeurpdo	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-20 15:48:04.751
cm4wxi1ef004n148ebp045msa	ankursuri@gmail.com		::ffff:127.0.0.1	2024-12-20 15:52:06.04
cm4wy64nr005h148esaobhtu1	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-20 16:10:49.992
cm4wy8bw4005i148epz478kbm	ankursuri@gmail.com		::1	2024-12-20 16:12:32.692
cm4wykzbg005n148eslleaimt	saritaiitmandi@gmail.com		::1	2024-12-20 16:22:22.908
cm4wyl8h6005o148e67qzjiq2	saritaiitmandi@gmail.com		::1	2024-12-20 16:22:34.795
cm4wyy3jd005p148e1oc06ps6	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-20 16:32:34.907
cm4wz2643005s148esibbxcv5	ankursuri@gmail.com		::ffff:127.0.0.1	2024-12-20 16:35:44.884
cm4wzclsc005t148eec9f0thr	saritaazad@gmail.com		::1	2024-12-20 16:43:51.744
cm4wzhdya005y148eky0w9lgs	ankursuri@gmail.com		::1	2024-12-20 16:47:34.882
cm4wzjf0x0061148e6u6c1qq7	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-20 16:49:09.57
cm4wzuhgj0064148e4s900kcb	puneet.azad@msit.in		::1	2024-12-20 16:57:45.942
cm4wzunzl0065148eykxdefdt	puneet.azad@msit.in		::1	2024-12-20 16:57:54.418
cm4wzxv9t0066148ezq7nlich	puneet.azad@msit.in		::ffff:127.0.0.1	2024-12-20 17:00:23.825
cm4wzz2o80067148e79ydri4c	saritaiitmandi@gmail.com		::1	2024-12-20 17:01:20.072
cm4x0011b006e148e4wqw5xhx	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-20 17:02:04.607
cm4xmzt1o0000r9d0n78v7r50	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-21 03:45:45.408
cm4xmzu820001r9d01h9r79dc	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-21 03:45:46.947
cm4xmzz5y0002r9d0xk8gaxmg	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-21 03:45:53.351
cm4y7rghf0010r9d0p3x27ssh	sarita@iitmandi.ac.in		::1	2024-12-21 13:27:07.81
cm4y7sv1i0015r9d0ny783cyg	ankursuri@gmail.com		::1	2024-12-21 13:28:13.35
cm4y8d3cs0019r9d01xd6empy	sarita@iitmandi.ac.in		::1	2024-12-21 13:43:57.228
cm4y9o3ye0029r9d0u77v6jam	ankursuri@gmail.com		::1	2024-12-21 14:20:30.839
cm4y9q7n7002ar9d0ttu7csk9	saritaiitmandi@gmail.com		::ffff:127.0.0.1	2024-12-21 14:22:08.947
cm4y9squc002br9d0wd400b27	saritaazad@gmail.com		::ffff:127.0.0.1	2024-12-21 14:24:07.141
cm4y9udfr002cr9d0hcmm2hd8	sarita@iitmandi.ac.in		::1	2024-12-21 14:25:23.079
cm4y9xi9r002dr9d0njfset1m	saritaiitmandi@gmail.com		::ffff:127.0.0.1	2024-12-21 14:27:49.296
cm4ya23kc002er9d02srtszbb	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-21 14:31:23.533
cm4yanqlz002fr9d00j7gvcnb	saritaiitmandi@gmail.com		::ffff:127.0.0.1	2024-12-21 14:48:13.161
cm4yb1t89002gr9d03hxd3g03	sarita@iitmandi.ac.in		::1	2024-12-21 14:59:09.739
cm50v6a1y0000govq8zjk84ri	stemprobe@gmail.com		::ffff:127.0.0.1	2024-12-23 09:58:02.844
cm50vlzst0001govq8jc5hx1r	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-23 10:10:16.046
cm50vxa830002govqhuq4ri9r	rahul@iitmandi.ac.in		::1	2024-12-23 10:19:02.769
cm50vxyhj0003govqbo7atuxx	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-23 10:19:34.231
cm50vynhy0004govq29yevlz0	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-23 10:20:06.646
cm50y16oj0005govqt3og93lz	s23007@students.iitmandi.ac.in		::1	2024-12-23 11:18:04.033
cm50yl8fu001kgovqcj2prxx0	sarita@iitmandi.ac.in		::1	2024-12-23 11:33:39.435
cm50z1ldj001lgovql0zlkupp	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-23 11:46:22.697
cm50z3dw7001ogovq7x9vtq77	ankursuri@gmail.com		::ffff:127.0.0.1	2024-12-23 11:47:46.327
cm50z8g9b001pgovquy7ir6se	sarita@iitmandi.ac.in		::1	2024-12-23 11:51:42.659
cm52bhfzy0000bp8q46wvhesg	d23275@students.iitmandi.ac.in		::ffff:127.0.0.1	2024-12-24 10:22:23.794
cm52bhk600001bp8qhq78cwjh	d23275@students.iitmandi.ac.in		::ffff:127.0.0.1	2024-12-24 10:22:29.209
cm52bxytq0004bp8q7bwx5ho9	D23275@students.iitmandi.ac.in		::ffff:127.0.0.1	2024-12-24 10:35:14.702
cm53940og000wbp8q1db32xrg	vanshkodesia@gmail.com		::ffff:127.0.0.1	2024-12-25 02:03:44.347
cm53infqw000xbp8q96lcnezh	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-25 06:30:46.867
cm53ink2j000ybp8qlgqtqoax	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2024-12-25 06:30:52.507
cm55pqhzb0000hsttp8auqfin	aimodel7303@gmail.com		::ffff:127.0.0.1	2024-12-26 19:24:39.421
cm5cnttqi0000abobqazm280u	aimodel7303@gmail.com		::1	2024-12-31 16:05:38.633
cm5cpblmc000nabob2o05kvp4	aimodel7303@gmail.com		::1	2024-12-31 16:47:27.527
cm5cpd7di000oabob3zs2nppd	aimodel7303@gmail.com		::ffff:127.0.0.1	2024-12-31 16:48:42.389
cm5ddyy3x001aabobor7livfj	sarita@iitmandi.ac.in		::1	2025-01-01 04:17:27.574
cm5ddz2np001babobl962ltuw	sarita@iitmandi.ac.in		::1	2025-01-01 04:17:33.494
cm5de6xke001cabobhxbqvp9e	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-01 04:23:40.129
cm5dg5gs9001eabob9xut92ft	sarita@iitmandi.ac.in		::1	2025-01-01 05:18:30.951
cm5dg5jkr001fabobqpaedrhy	sarita@iitmandi.ac.in		::1	2025-01-01 05:18:34.587
cm5dlon8s001gabobr90vcqsj	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-01 07:53:23.857
cm5dmnq58001kabobh367u9y0	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-01 08:20:40.587
cm5dom7ln001nabobg9kkki57	s23007@students.iitmandi.ac.in		::1	2025-01-01 09:15:29.132
cm5dpyx6d001pabobavxwe715	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-01 09:53:21.766
cm5dpz35q001qabobgndvcroa	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-01 09:53:29.534
cm5dpz3rv001rabobz5qv7bpm	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-01 09:53:30.332
cm5dpz41x001sabobcbpfyepq	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-01 09:53:30.693
cm5dpz47l001tabob6hr1q6ey	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-01 09:53:30.897
cm5dpz4iw001uabob34mtzmwv	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-01 09:53:31.305
cm5dpz4og001vabobeouxufn6	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-01 09:53:31.504
cm5dpz4sr001wabobktsfsu9i	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-01 09:53:31.659
cm5dpz4yx001xabobl5i045v6	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-01 09:53:31.881
cm5dpz53m001yabobknem7zwp	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-01 09:53:32.051
cm5dpz8sh001zaboboze152mq	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-01 09:53:36.832
cm5dpza290020abobg5wpq019	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-01 09:53:38.481
cm5dpzarh0021abobz5894a37	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-01 09:53:39.389
cm5gkin4m0012kg0drre0t1m6	D22095@students.iitmandi.ac.in		::1	2025-01-03 09:44:02.693
cm5dpzhl90022abobglud0i17	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-01 09:53:48.237
cm5dpzivw0023abobta3bih0e	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-01 09:53:49.916
cm5dpzkb60024abobxy7aqrun	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-01 09:53:51.762
cm5dpzusl0025abobgzgy8cup	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-01 09:54:05.349
cm5dqju800026abobw3afr7u3	aimodel7303@gmail.com		::1	2025-01-01 10:09:37.712
cm5e1oi26000s3c3trpazxhd6	garg.sonu2991@gmail.com		::1	2025-01-01 15:21:11.022
cm5e1qlm7000t3c3t8xmshr2h	Rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-01 15:22:48.943
cm5e1qu6a000u3c3tuuv8a1sr	Rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-01 15:23:00.034
cm5e1rfe0000v3c3tq4jo8yxh	rahul@iitmandi.ac.in		::1	2025-01-01 15:23:27.528
cm5e2g70n000y3c3ttkfuambk	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-01 15:42:43.065
cm5e2galr000z3c3tmj7lfb1v	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-01 15:42:47.726
cm5e2xagw00183c3tcyk1v2wo	d21036@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-01 15:56:00.703
cm5e3zraa00193c3t2m3wq8if	neerajpunia1993@gmail.com		::1	2025-01-01 16:25:55.407
cm5e4acmm001c3c3t2lul6sxk	aimodel7303@gmail.com		::1	2025-01-01 16:34:09.646
cm5e4b4id001d3c3tvqkmlahg	aimodel7303@gmail.com		::1	2025-01-01 16:34:45.781
cm5e6e0e5001f3c3t3c5emmfo	s23007@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-01 17:32:59.631
cm5e6on11001g3c3tfp5qa6iv	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-01 17:41:15.528
cm5e6ord6001h3c3tui9aicgj	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-01 17:41:21.162
cm5e90v1x001o3c3tkxcgs747	deepakprajapatidp@gmail.com		::ffff:127.0.0.1	2025-01-01 18:46:45.045
cm5e9srec00233c3tgw863vc3	ns3410481@gmail.com		::1	2025-01-01 19:08:26.663
cm5e9uo2700263c3tu7fz7hbq	ns3410481@gmail.com		::ffff:127.0.0.1	2025-01-01 19:09:55.663
cm5ell3c90001scbonntcywnk	sarita@iitmandi.ac.in		::1	2025-01-02 00:38:24.297
cm5er45t40004scbog5w0z5l0	katiyarmuskan73@gmail.com		::1	2025-01-02 03:13:12.04
cm5ev2vul000012aaef7uh706	maitinkishan@gmail.com		::ffff:127.0.0.1	2025-01-02 05:04:10.926
cm5exd26u000212aaci3cbhtw	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-02 06:08:04.937
cm5exgzv2000312aadwqg3kzo	s23007@students.iitmandi.ac.in		::1	2025-01-02 06:11:08.558
cm5exhree000412aa85f8aqp0	sarita@iitmandi.ac.in		::1	2025-01-02 06:11:44.246
cm5exhwu7000512aavlthjj8b	sarita@iitmandi.ac.in		::1	2025-01-02 06:11:51.296
cm5ezudkq000612aak4kx53sc	sarita@iitmandi.ac.in		::1	2025-01-02 07:17:32.069
cm5ezy2aw000712aashndcu62	s23007@students.iitmandi.ac.in		::1	2025-01-02 07:20:24.104
cm5f0ufh5000812aa47imbc54	its.ishansharma@gmail.com		::ffff:127.0.0.1	2025-01-02 07:45:34.154
cm5f12ar7000c12aahislxtrg	s23006@students.iitmandi.ac.in		::1	2025-01-02 07:51:41.299
cm5f12d3g000d12aagb2n98c7	s23006@students.iitmandi.ac.in		::1	2025-01-02 07:51:44.332
cm5f12maj000e12aaarqq7e1h	s23006@students.iitmandi.ac.in		::1	2025-01-02 07:51:56.251
cm5f1u69q000f12aad6gt10ns	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-02 08:13:21.839
cm5f1uamx000g12aaxh9bkmat	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-02 08:13:27.514
cm5f2aktx000i12aa02m3nhyr	katiyarmuskan73@gmail.com		::ffff:127.0.0.1	2025-01-02 08:26:07.203
cm5f57rml000r12aasnszmh7e	d22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-02 09:47:54.909
cm5f57t6x000s12aa7duv5583	d22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-02 09:47:56.938
cm5f58097000t12aanva6kasg	d22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-02 09:48:06.092
cm5f5813q000u12aatk8utz10	d22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-02 09:48:07.191
cm5f58bip000v12aa72yw0rln	D22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-02 09:48:20.689
cm5f58cdo000w12aadfr9vr14	D22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-02 09:48:21.804
cm5f58kbv000x12aausowlkre	D22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-02 09:48:32.106
cm5f98tbv0002ykcpi8nzdlwz	s23007@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-02 11:40:42.216
cm5f9m07x000pykcpqa3vu37a	rahul@iitmandi.ac.in		::1	2025-01-02 11:50:57.677
cm5f9rcx3000qykcpi1tdqrfe	s23007@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-02 11:55:07.431
cm5f9yer9000rykcpugltxg9e	s23007@students.iitmandi.ac.in		::1	2025-01-02 12:00:36.389
cm5f9z1w6000sykcprztz2zj6	s23007@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-02 12:01:06.39
cm5f9z3ub000tykcppqrnr91e	aimodel7303@gmail.com		::1	2025-01-02 12:01:08.915
cm5fa14y9000uykcpuupk94gl	rahul@iitmandi.ac.in		::1	2025-01-02 12:02:43.665
cm5fa1buf000vykcp3hkbdg33	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-02 12:02:52.6
cm5fbwb3l0000kg0d8e6ai6wa	sarita@iitmandi.ac.in		::1	2025-01-02 12:54:57.586
cm5ff0jk50004kg0dljlblfz6	s23007@students.iitmandi.ac.in		::1	2025-01-02 14:22:14.005
cm5ff1izz0005kg0d1ak7wdmd	s23007@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-02 14:22:59.951
cm5ff3cq60006kg0dlst6v37g	s23007@students.iitmandi.ac.in		::1	2025-01-02 14:24:25.133
cm5ffjksq0007kg0dozm0d7zl	s23007@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-02 14:37:02.075
cm5fhutzj000akg0dk4cxi3od	s23007@students.iitmandi.ac.in		::1	2025-01-02 15:41:46.432
cm5fhx9w4000bkg0d2v32yawi	s23007@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-02 15:43:40.372
cm5fhypkn000ckg0dhp7aqdyw	s23007@students.iitmandi.ac.in		::1	2025-01-02 15:44:47.349
cm5fhzqjb000dkg0da2n16g63	s23007@students.iitmandi.ac.in		::1	2025-01-02 15:45:35.254
cm5fi2fxg000ekg0dt6dmsltq	s23007@students.iitmandi.ac.in		::1	2025-01-02 15:47:41.461
cm5fi4ssu000fkg0daq5rh9x1	s23007@students.iitmandi.ac.in		::1	2025-01-02 15:49:31.47
cm5fi6d3l000gkg0d8i46yqo0	s23007@students.iitmandi.ac.in		::1	2025-01-02 15:50:44.432
cm5fi9m9m000hkg0dk971vum0	s23007@students.iitmandi.ac.in		::1	2025-01-02 15:53:16.267
cm5fk39yp000ikg0d90qk1ovj	s23006@students.iitmandi.ac.in		::1	2025-01-02 16:44:19.62
cm5fmqy95000jkg0d9bjnohx2	s23006@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-02 17:58:43.42
cm5fn0szg000mkg0d7s1fixet	ns3410481@gmail.com		::ffff:127.0.0.1	2025-01-02 18:06:23.152
cm5gdlbbt000nkg0d871su4k3	aimodel7303@gmail.com		::1	2025-01-03 06:30:10.03
cm5gk221k000okg0d1p2sixrn	D22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-03 09:31:08.869
cm5gk23bx000pkg0dvoup8lsv	D22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-03 09:31:10.557
cm5gk2450000qkg0dcep1nk75	D22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-03 09:31:11.604
cm5gk26nf000rkg0d11wlfhjj	D22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-03 09:31:14.859
cm5gk27p6000skg0dlxme9efm	D22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-03 09:31:16.219
cm5gk2bwa000tkg0ddv06xbnj	D22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-03 09:31:21.658
cm5gk2cn8000ukg0dm56bhyzi	D22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-03 09:31:22.629
cm5gk4qze000xkg0d4tekpl28	shivamksdubey@gmail.com		::ffff:127.0.0.1	2025-01-03 09:33:14.522
cm5gkiobm0013kg0d69r59f6q	D22095@students.iitmandi.ac.in		::1	2025-01-03 09:44:04.258
cm5gkiqle0014kg0dgx2socnz	D22095@students.iitmandi.ac.in		::1	2025-01-03 09:44:07.202
cm5gkirf00015kg0dneonfd15	D22095@students.iitmandi.ac.in		::1	2025-01-03 09:44:08.268
cm5gkivma0016kg0d51hc4rrj	D22095@students.iitmandi.ac.in		::1	2025-01-03 09:44:13.714
cm5gkiwfu0017kg0dnvgr31po	D22095@students.iitmandi.ac.in		::1	2025-01-03 09:44:14.778
cm5gkixag0018kg0d4rcs5e15	D22095@students.iitmandi.ac.in		::1	2025-01-03 09:44:15.88
cm5gkj22e0019kg0d49nmbk80	shivamksdubey@gmail.com		::1	2025-01-03 09:44:22.07
cm5gkjd66001akg0deoxrz6wc	D22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-03 09:44:36.463
cm5gkjdwr001bkg0dx2ht93ku	D22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-03 09:44:37.419
cm5gkjff6001ckg0dj58fvge3	D22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-03 09:44:39.378
cm5gkjhf7001dkg0d4hqho65m	D22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-03 09:44:41.972
cm5gkjkf7001ekg0dultjzobi	D22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-03 09:44:45.86
cm5gkjwws001fkg0d3tcy0j5a	D22095@students.iitmandi.ac.in		::1	2025-01-03 09:45:02.044
cm5gkjymx001gkg0dr3dtybyi	D22095@students.iitmandi.ac.in		::1	2025-01-03 09:45:04.281
cm5gkk2sw001hkg0dbjna7n2j	D22095@students.iitmandi.ac.in		::1	2025-01-03 09:45:09.68
cm5gkk529001ikg0delbnp47x	D22095@students.iitmandi.ac.in		::1	2025-01-03 09:45:12.61
cm5gkk5pc001jkg0dgqw5lair	D22095@students.iitmandi.ac.in		::1	2025-01-03 09:45:13.44
cm5gklheo001lkg0docxif5id	D22095@students.iitmandi.ac.in		::1	2025-01-03 09:46:15.264
cm5gkljcf001mkg0d038u84bp	D22095@students.iitmandi.ac.in		::1	2025-01-03 09:46:17.776
cm5gklr3d001nkg0duubcug0d	D22095@students.iitmandi.ac.in		::1	2025-01-03 09:46:27.816
cm5gkm0cg001okg0d4pwqfhl9	D22095@students.iitmandi.ac.in		::1	2025-01-03 09:46:39.808
cm5gkm2e1001pkg0dnn7yvai1	D22095@students.iitmandi.ac.in		::1	2025-01-03 09:46:42.457
cm5gkm2y8001qkg0dujd9dy44	D22095@students.iitmandi.ac.in		::1	2025-01-03 09:46:43.184
cm5gkm38f001rkg0ddsgan2uj	D22095@students.iitmandi.ac.in		::1	2025-01-03 09:46:43.551
cm5gkm6ug001skg0d929ddm8x	shivamksdubey@gmail.com		::1	2025-01-03 09:46:48.232
cm5gkx1na001tkg0d0zl3l5ak	D22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-03 09:55:14.695
cm5gkx2gn001ukg0dcdieus12	D22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-03 09:55:15.767
cm5gkx386001vkg0d5s2794v3	D22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-03 09:55:16.758
cm5gkx633001wkg0dwqp1vn4l	D22095@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-03 09:55:20.463
cm5glgm180025kg0d56ta8guu	D22095@students.iitmandi.ac.in		::1	2025-01-03 10:10:27.58
cm5glhisq0026kg0demvk0t90	D22095@students.iitmandi.ac.in		::1	2025-01-03 10:11:10.058
cm5glhuru0027kg0d5mop5cn5	D22095@students.iitmandi.ac.in		::1	2025-01-03 10:11:25.578
cm5gli47d0028kg0dea4xzkmi	shivamksdubey@gmail.com		::1	2025-01-03 10:11:37.801
cm5grb94b002ckg0d2ceqkmr2	s23007@students.iitmandi.ac.in		::1	2025-01-03 12:54:15.257
cm5grbf80002dkg0dojap12re	s23007@students.iitmandi.ac.in		::1	2025-01-03 12:54:23.184
cm5grepev002ekg0dpy6khz6y	s23007@students.iitmandi.ac.in		::1	2025-01-03 12:56:56.359
cm5gwsjls002fkg0dsbg7ghfh	s23007@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-03 15:27:40.077
cm5gwsomg002gkg0df67a521g	s23006@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-03 15:27:46.6
cm5gwttii002hkg0dicw43s06	s23007@students.iitmandi.ac.in		::1	2025-01-03 15:28:39.593
cm5gwwgqx002ikg0d6ow6054k	s23006@students.iitmandi.ac.in		::1	2025-01-03 15:30:43.017
cm5gwyaqb002jkg0dt8t6todq	s23007@students.iitmandi.ac.in		::1	2025-01-03 15:32:08.531
cm5ht6wza002mkg0dawaniniw	shivamksdubey@gmail.com		::ffff:127.0.0.1	2025-01-04 06:34:38.264
cm5irwuk1002nkg0d9lumuh1r	maitinkishan@gmail.com		::1	2025-01-04 22:46:35.124
cm5izv89m002okg0dtyz087um	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-05 02:29:16.534
cm5k8xn5s002xkg0dpx20c3wg	dheeraj@iitmandi.ac.in		::1	2025-01-05 23:30:51.904
cm5kgv6420031kg0dp6kfi9id	mohitskarki@gmail.com		::1	2025-01-06 03:12:53.426
cm5kyrubq0000wcn6fbupslf1	aimodel7303@gmail.com		::1	2025-01-06 11:34:11.258
cm5kytfug0001wcn6syrnmsl0	aimodel7303@gmail.com		::1	2025-01-06 11:35:25.816
cm5kyxhcp0002wcn6pat8rh3v	aimodel7303@gmail.com		::1	2025-01-06 11:38:34.393
cm5kyxn9i0003wcn6z3w75nhh	aimodel7303@gmail.com		::1	2025-01-06 11:38:42.054
cm5l3mj5v0006tuofqsyqmi98	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-06 13:50:01.543
cm5l412ms0007tuoff2w3bht5	ns3410481@gmail.com		::ffff:127.0.0.1	2025-01-06 14:01:20.004
cm5lb0ols000etuofg51ld2aj	s23007@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-06 17:16:59.128
cm5lb18de000ftuoflrhytwib	s23007@students.iitmandi.ac.in		::1	2025-01-06 17:17:24.769
cm5lx944i000gtuofqvm8bhwq	deepakprajapatidp@gmail.com		::ffff:127.0.0.1	2025-01-07 03:39:24.014
cm5lx9i6e000htuofhvs0lpe9	deepakprajapatidp@gmail.com		::ffff:127.0.0.1	2025-01-07 03:39:42.277
cm5lxa8ms000ituof5y26kl1t	deepakprajapatidp@gmail.com		::ffff:127.0.0.1	2025-01-07 03:40:16.564
cm5lxax5p000jtuofm1r10l53	deepakprajapatidp@gmail.com		::ffff:127.0.0.1	2025-01-07 03:40:48.349
cm5lxb6ph000ktuofwfg5up3p	deepakprajapatidp@gmail.com		::ffff:127.0.0.1	2025-01-07 03:41:00.725
cm5lxed00000mtuoflu9q0kek	deepakprajapatidp@gmail.com		::ffff:127.0.0.1	2025-01-07 03:43:28.848
cm5m2eg9b000ntuofo1fqkoac	d23275@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-07 06:03:31.126
cm5m2elqs000otuof0zq077s5	d23275@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-07 06:03:38.26
cm5m2kqdn000qtuofva94uplc	d23275@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-07 06:08:24.203
cm5m2l17h000rtuofvjowftxr	d23275@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-07 06:08:38.223
cm5m4cgwo000ttuof8tzxk22x	sarita@iitmandi.ac.in		::1	2025-01-07 06:57:57.911
cm5m9jt2i000utuof1blv476o	s23007@students.iitmandi.ac.in		::1	2025-01-07 09:23:38.325
cm5m9lhtb000vtuoffouyfn9x	s23007@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-07 09:24:57.071
cm5mgzcl40010tuof8qr9jpn3	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-07 12:51:40.792
cm5nfhcpw0011tuofut3tvar1	D23275@students.iitmandi.ac.in		::1	2025-01-08 04:57:27.667
cm5nfl97r0012tuofephyokte	d22040@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-08 05:00:29.799
cm5nfldu20013tuof77t6sazo	d22040@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-08 05:00:35.787
cm5nfr5pl0016tuoforpm9elx	d22040@students.iitmandi.ac.in		::1	2025-01-08 05:05:05.193
cm5nmvfyw0018tuofw612jby5	dheeraj@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-08 08:24:22.403
cm5nmvk700019tuofue677kyz	dheeraj@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-08 08:24:27.901
cm5nmvqto001atuofd70c4bsv	dheeraj@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-08 08:24:36.492
cm5nmxvzo001ctuofy7nubcod	dheeraj@iitmandi.ac.in		::1	2025-01-08 08:26:16.5
cm5nyp90e001gtuofls64t51h	d23269@students.iitmandi.ac.in		::1	2025-01-08 13:55:28.862
cm5nyxu93001jtuofwfyukpn9	rishabh2do@gmail.com		::ffff:127.0.0.1	2025-01-08 14:02:09.639
cm5nzg62b001ltuof2axcol5e	rishabh2do@gmail.com		::ffff:127.0.0.1	2025-01-08 14:16:24.74
cm5nzmibo001mtuofceslbwkv	d22076@students.iitmandi.ac.in		::1	2025-01-08 14:21:20.58
cm5nztzv2001ptuofb5pvl11n	d22076@students.iitmandi.ac.in		::1	2025-01-08 14:27:09.902
cm5nzu1hr001qtuoftf74v7au	d22076@students.iitmandi.ac.in		::1	2025-01-08 14:27:12.015
cm5nzv3hj001rtuof54knrvo3	d22076@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-08 14:28:01.239
cm5nzx3xl001ttuofcv7u276q	d22076@students.iitmandi.ac.in		::1	2025-01-08 14:29:35.145
cm5o0llmn001xtuof9uao3hth	d24139@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-08 14:48:37.823
cm5o0lzyw001ytuoflot013nl	d24139@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-08 14:48:56.407
cm5o0njvy0021tuofudeialm3	d23180@students.iitmadi.ac.in		::ffff:127.0.0.1	2025-01-08 14:50:08.879
cm5o0nkn40022tuofl19w522e	d24139@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-08 14:50:09.856
cm5o254qw002htuofdgfte96h	dd24015@students.iitmandi.ac.in		::1	2025-01-08 15:31:48.679
cm5o256i6002ituofltpwlj8w	dd24015@students.iitmandi.ac.in		::1	2025-01-08 15:31:50.959
cm5o25u34002jtuof5j322uc7	dd24015@students.iitmandi.ac.in		::1	2025-01-08 15:32:21.52
cm5o6pu8c002ytuofvoc6sa7m	ashis36755@gmail.com		::ffff:127.0.0.1	2025-01-08 17:39:53.292
cm5o8lfub0037tuofx42ig10a	maitinkishan@gmail.com		::1	2025-01-08 18:32:27.238
cm5ou57ml0039tuof0hmn76co	ashis36755@gmail.com		::1	2025-01-09 04:35:41.633
cm5p5n3ue003atuofquoh0m4e	aimodel7303@gmail.com		::1	2025-01-09 09:57:32.317
cm5p6erg0003btuofq2zwbue2	dheeraj@iitmandi.ac.in		::1	2025-01-09 10:19:02.625
cm5pc16sb003ftuofyl0rk67w	21f3002439@ds.study.iitm.ac.in		::ffff:127.0.0.1	2025-01-09 12:56:27.035
cm5pdcxaz0048tuofbz4ybjrb	sariraazad@gmail.com		::1	2025-01-09 13:33:34.219
cm5pdd6g40049tuofd7l44tpk	sariraazad@gmail.com		::1	2025-01-09 13:33:46.084
cm5pdeuik004atuof5iq8vx09	saritaazad@gmail.com		::ffff:127.0.0.1	2025-01-09 13:35:03.931
cm5pdj3a80055tuoflcb5xa8i	sarita@iitmandi.ac.in		::1	2025-01-09 13:38:21.92
cm5pdmt6o005atuof2wjqqfnp	saritaazad@gmail.com		::1	2025-01-09 13:41:15.441
cm5pdmu2q005btuoftb20htvi	saritaazad@gmail.com		::ffff:127.0.0.1	2025-01-09 13:41:16.61
cm5pdmuuu005ctuof5t2qlhrz	saritaazad@gmail.com		::ffff:127.0.0.1	2025-01-09 13:41:17.622
cm5pdn1cn005dtuofbvceg324	saritaazad@gmail.com		::ffff:127.0.0.1	2025-01-09 13:41:26.039
cm5pe0cld0068tuofnm41osbi	sarita@iitmandi.ac.in		::1	2025-01-09 13:51:47.12
cm5pe1rn8006dtuofoiuykd5z	saritaazad@gmail.com		::1	2025-01-09 13:52:53.299
cm5pemxye006etuof2txs2nu1	21f3002439@ds.study.iitm.ac.in		::1	2025-01-09 14:09:21.239
cm5piljge007dtuof860faab8	21f3002439@ds.study.iitm.ac.in		::ffff:127.0.0.1	2025-01-09 16:00:14.252
cm5qd9wcz007etuofkairyjf2	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-10 06:18:59.184
cm5qdhdq1007htuof7vbmnjpn	puneet.azad@msit.in		::1	2025-01-10 06:24:48.298
cm5qdlkf5007ituof979swwfh	sarita@iitmandi.ac.in		::1	2025-01-10 06:28:03.617
cm5qjlks7007utuof6885ld8n	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-10 09:16:01.746
cm5qjrpgs007vtuof6431fen0	aimodel7303@gmail.com		::1	2025-01-10 09:20:47.787
cm5qkmh4x007ytuofu1bzew3z	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-10 09:44:43.313
cm5r4nu4i0081tuof3b64932x	deepakprajapatidp@gmail.com		::1	2025-01-10 19:05:39.113
cm5shg8u9008htuoflb32hy47	puneet.azad@msit.in		::1	2025-01-11 17:51:26.144
cm5shgh4z008ituofpetcst6p	puneet.azad@msit.in		::1	2025-01-11 17:51:36.899
cm5shgkba008jtuofjjqpvzxo	puneet.azad@msit.in		::1	2025-01-11 17:51:41.015
cm5shgnj6008ktuofng32neyo	puneet.azad@msit.in		::1	2025-01-11 17:51:45.186
cm5shk4jj008ltuof0ixr5dba	puneet.azad@msit.in		::1	2025-01-11 17:54:27.198
cm5shljbr008mtuofjexd7rnt	puneet.azad@msit.in		::ffff:127.0.0.1	2025-01-11 17:55:32.999
cm5tmos0s0002u9hu2u81nlar	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-12 13:05:48.508
cm5tubcqc0003u9hu9qa0fksz	maitinkishan@gmail.com		::ffff:127.0.0.1	2025-01-12 16:39:19.064
cm5ul3p320004u9huxgst2pta	d22040@students.iitmandi.ac.in		::1	2025-01-13 05:09:11.452
cm5umb0430007u9huicvvfa7n	d24177@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-13 05:42:51.987
cm5v1cke90008u9hulxxwnh4f	maitinkishan@gmail.com		::1	2025-01-13 12:43:59.102
cm5w3n7pz0009u9huniemqcvk	sarita@iitmandi.ac.in		::1	2025-01-14 06:36:01.332
cm5wfd61z000du9hunyeqws9e	maitinkishan@gmail.com		::1	2025-01-14 12:04:08.014
cm5xkel9s000gu9hufjnayryl	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-15 07:12:58.65
cm5xmp5to000ju9hurn49lcup	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-15 08:17:11.079
cm5xq14rd000ku9hukgmc04pl	maitinkishan@gmail.com		::1	2025-01-15 09:50:28.418
cm5xyi3oh000lu9huk5jv6u30	rahul@iitmandi.ac.in		::1	2025-01-15 13:47:37.084
cm5y116h7000mu9huuacjef6h	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-15 14:58:26.426
cm5y1a5v3000nu9hu15bwt0lk	rahul@iitmandi.ac.in		::1	2025-01-15 15:05:25.536
cm5y1azvw000ou9hutl7swr96	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-15 15:06:04.46
cm5y1xzbu000pu9hu74bdg2xr	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-15 15:23:56.81
cm5y4l4v5000qu9huwg2dp6wq	maitinkishan@gmail.com		::ffff:127.0.0.1	2025-01-15 16:37:56.305
cm5y4lw5k000ru9hu0w02e7ti	maitinkishan@gmail.com		::1	2025-01-15 16:38:31.688
cm5y4lyul000su9hukbkkpwmy	maitinkishan@gmail.com		::1	2025-01-15 16:38:35.181
cm5y5bzq7000tu9huzdqvqt8w	maitinkishan@gmail.com		::1	2025-01-15 16:58:49.358
cm5ybtyx5000wu9huly1s0gvf	maitinkishan@gmail.com		::ffff:127.0.0.1	2025-01-15 20:00:45.816
cm5ycgspd0000j2rkqv6vhjhb	aimodel7303@gmail.com		::1	2025-01-15 20:18:30.865
cm5ycjzz90001j2rki4ik7szr	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-15 20:21:00.261
cm5ydrjot0000vhshv4ubxbbx	maitinkishan@gmail.com		::1	2025-01-15 20:54:52.003
cm5yee8oc0001vhshlrhqxyr2	sarita@iitmandi.ac.in		::1	2025-01-15 21:12:30.815
cm5yeed700002vhsh4027457f	sarita@iitmandi.ac.in		::1	2025-01-15 21:12:36.685
cm5yiyv670004vhsh7w2c2vgy	maitinkishan@gmail.com		::1	2025-01-15 23:20:31.554
cm5yrq6ec0005vhshpm8bw2jr	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-16 03:25:42.719
cm5ytt9il0006vhshjviy1rjn	garg.sonu2991@gmail.com		::1	2025-01-16 04:24:05.976
cm5yttf8y0007vhsh99cev1sv	garg.sonu2991@gmail.com		::1	2025-01-16 04:24:13.427
cm5yy16ms0008vhshqgethkbx	sarita@iitmandi.ac.in		::1	2025-01-16 06:22:13.933
cm5yycz40000bvhshqxk0yw5g	garg.sonu2991@gmail.com		::1	2025-01-16 06:31:24.096
cm5yyrpdo000evhshmv4xna64	rahuk@iitmandi.ac.in		::1	2025-01-16 06:42:51.31
cm5yyrvgp000fvhshx0dkoxmi	rahul@iitmandi.ac.in		::1	2025-01-16 06:42:59.209
cm5yz97h4000gvhshjivsun43	d22040@students.iitmandi.ac.in		::1	2025-01-16 06:56:27.91
cm5yzazg9000hvhsh5y38mdod	d22040@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-16 06:57:50.842
cm5yzsyu6000kvhshhzpfzly0	ayushmodanwal006@gmail.com		::ffff:127.0.0.1	2025-01-16 07:11:49.854
cm5z2go7r000lvhshm7khll33	dd24015@students.iitmandi.ac.in		::1	2025-01-16 08:26:15.043
cm5z9qs59000qvhsha60qm47r	d23180@students.iitmandi.ac.in		::1	2025-01-16 11:50:03.999
cm5z9ycw9000rvhshdjb8kphk	shivamksdubey@gmail.com		::1	2025-01-16 11:55:57.499
cm5zbrut7001gvhshji4m5pcg	chiragporwal09@gmail.com		::1	2025-01-16 12:46:53.371
cm5zbylqj001jvhshnko0gu14	d20055@stuedts.iitmandi.ac.in		::1	2025-01-16 12:52:08.203
cm5zbysxo001kvhshx3bdgn2e	d20055@students.iitmandi.ac.in		::1	2025-01-16 12:52:17.532
cm5zesa2b001lvhshkcpb2z8p	rahul@iitmandi.ac.in		::1	2025-01-16 14:11:11.974
cm5zf75aa003bvhsh4g2he6ue	saritaazad@gmail.com		::1	2025-01-16 14:22:45.619
cm5zf8p65003gvhshqrv2rfb5	rahul@iitmandi.ac.in		::1	2025-01-16 14:23:58.061
cm5zfea7e003nvhshuh78qeqy	garg.sonu2991@gmail.com		::ffff:127.0.0.1	2025-01-16 14:28:18.589
cm5zfecrs003ovhsholdzqdvj	garg.sonu2991@gmail.com		::1	2025-01-16 14:28:21.928
cm5zfg8y7003pvhshq3whw1q4	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-16 14:29:50.287
cm5zg9v88003qvhsh5taraqje	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-16 14:52:52.168
cm5zg9wzr003rvhshzovki347	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-16 14:52:54.472
cm5zi3iab003wvhshfwxubjss	rahul@iitmandi.ac.in		::1	2025-01-16 15:43:54.695
cm5zi6e160041vhshzhpue98m	sarita@iitmandi.ac.in		::1	2025-01-16 15:46:09.162
cm5zi7vtw0046vhshlubu8z0a	rahul@iitmandi.ac.in		::1	2025-01-16 15:47:18.884
cm5zledxo004cvhsh9l2rsfjr	rahulrajwanshi678@gmail.com		::ffff:127.0.0.1	2025-01-16 17:16:21.132
cm5zm05xq004fvhsh1ycocaxc	ayushmodanwal006@gmail.com		::ffff:127.0.0.1	2025-01-16 17:33:17.182
cm5zmvzgd004mvhshm5nmmj1o	d20011@students.iitmandi.ac.in		::1	2025-01-16 17:58:01.772
cm5znhhki004pvhshpetungwt	ayushmodanwal006@gmail.com		::ffff:127.0.0.1	2025-01-16 18:14:45.028
cm5znhik9004qvhshjvhaxkyr	ayushmodanwal006@gmail.com		::ffff:127.0.0.1	2025-01-16 18:14:46.329
cm5znhjue004rvhshfk60bvon	ayushmodanwal006@gmail.com		::ffff:127.0.0.1	2025-01-16 18:14:47.991
cm5zpxr8r004yvhsh3jueh0t8	rahulrajwanshi678@gmail.com		::1	2025-01-16 19:23:23.307
cm5zpyceo004zvhshgjbkkc4r	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-16 19:23:50.736
cm5zpye500050vhsh6lbwfolp	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-16 19:23:52.981
cm5zq19w00052vhshhvubk8w2	d19004@students.iitmandi.ac.in		::1	2025-01-16 19:26:07.44
cm60b7wa40054vhshcdnz4c59	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 05:19:08.304
cm60b7zgh0055vhshqopt0z0p	rahul@iitmandi.ac.in		::1	2025-01-17 05:19:12.449
cm60b98lx0058vhshsunhqxtm	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 05:20:10.965
cm60bbdml0059vhsht18h0kge	ankursuri@gmail.com		::ffff:127.0.0.1	2025-01-17 05:21:50.781
cm60bbhph005avhsh6nl0jv24	ankursuri@gmail.com		::ffff:127.0.0.1	2025-01-17 05:21:56.07
cm60bd07n005fvhshlymtgoys	rahul@iitmandi.ac.in		::1	2025-01-17 05:23:06.707
cm60bdwn9005gvhshx1nlxm65	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 05:23:48.741
cm60bf6xd005hvhshklu7jeew	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 05:24:48.707
cm60bfb7y005ivhshapxzbj5c	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 05:24:54.287
cm60bh6u0005lvhshuvrlcq01	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 05:26:21.912
cm60bouvj005mvhsh2jaist8r	puneet.azad@msit.in		::1	2025-01-17 05:32:19.648
cm60bpxqe005rvhshb7l6qm31	sarita@iitmandi.ac.in		::1	2025-01-17 05:33:10.022
cm60buxbl005svhshlttptxb5	rahul@iitmandi.ac.in		::1	2025-01-17 05:37:02.768
cm60d3xu8005tvhsh5np4768u	21f3002439@ds.study.iitm.ac.in		::ffff:127.0.0.1	2025-01-17 06:12:02.941
cm60d6ai0005uvhsh8g85vq3x	21f3002439@ds.study.iitm.ac.in		::ffff:127.0.0.1	2025-01-17 06:13:52.68
cm60deibx006rvhsh8mr8nsoe	sarita@iitmandi.ac.in		::1	2025-01-17 06:20:16.06
cm60dlaz6006uvhshzs1ovu18	saritaiitmandi@gmail.com		::1	2025-01-17 06:25:33.138
cm60e1r9n008ovhshwhxbhhtc	sarita@iitmandi.ac.in		::1	2025-01-17 06:38:20.734
cm60fboc5008vvhshfsv6epqf	d23182@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 07:14:03.125
cm60fg7600090vhshazl4w5yw	d23275@students.iitmandi.ac.in		::1	2025-01-17 07:17:34.152
cm60fge920091vhsh42ocaum0	d23275@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 07:17:43.334
cm60fmqab0094vhshuif7rbq0	d23275@students.iitmandi.ac.in		::1	2025-01-17 07:22:38.847
cm60fmxtn0095vhshwvju7emz	d23275@students.iitmandi.ac.in		::1	2025-01-17 07:22:48.635
cm60fmyw80096vhsh1vapeoju	d23275@students.iitmandi.ac.in		::1	2025-01-17 07:22:50.024
cm60fxx3n0097vhshlqkxj0ko	d23275@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 07:31:20.9
cm60fxyxc0098vhshx939obnd	d23275@students.iitmandi.ac.in		::1	2025-01-17 07:31:23.281
cm60fz8dx0099vhshg4k1w23m	d23275@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 07:32:22.197
cm60g1by0009cvhsh28onfv47	d23275@students.iitmandi.ac.in		::1	2025-01-17 07:34:00.12
cm60g4c93009evhshsvyq5vi8	d23275@students.iitmandi.ac.in		::1	2025-01-17 07:36:20.487
cm60g4ed6009fvhshkf51ctsm	d23275@students.iitmandi.ac.in		::1	2025-01-17 07:36:23.21
cm60g5rsx009gvhsh89cfqvgy	d23275@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 07:37:27.297
cm60gbzrx009hvhshqc0uo0up	d23275@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 07:42:17.549
cm60gd9o2009ivhshvmtxrieq	d23275@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 07:43:17.042
cm60gdchy009jvhshd54u54rg	d23275@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 07:43:20.71
cm60gde5v009kvhsh8ownece5	d23182@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 07:43:22.868
cm60ia8qd009lvhsht7tvm1cx	s23006@students.iitmandi.ac.in		::1	2025-01-17 08:36:55.077
cm60iak8t009mvhsh7zl64mca	s23006@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 08:37:10.014
cm60iam6w009nvhshcyvtd7cs	s23006@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 08:37:12.536
cm60ib4sv009ovhshmuwrnuc5	s23006@students.iitmandi.ac.in		::1	2025-01-17 08:37:36.655
cm60imuow00a4vhsh6ageilpq	d22106@students.iitmandi.ac.in		::1	2025-01-17 08:46:43.424
cm60jvt0x00a8vhsh9ty2ysly	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:21:40.765
cm60jvx8v00a9vhshwne0wfxw	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:21:46.256
cm60jvy0200aavhsh4oaw1id2	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:21:47.234
cm60jw0sk00abvhsh5zkbdvko	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:21:50.852
cm60jw1oo00acvhshkb3s8faq	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:21:52.008
cm60jw86h00advhsh2fkj8gh5	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:22:00.424
cm60jwjjx00aevhshgctgn35x	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:22:15.165
cm60jwqpz00afvhshqx2bm67m	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:22:24.455
cm60jwrpa00agvhshyd43egtm	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:22:25.726
cm60jwvcc00ahvhshez3w1vtn	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:22:30.444
cm60jx5xa00aivhshywkue960	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:22:44.158
cm60jx6xn00ajvhshcetd6lmm	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:22:45.468
cm60jx7l400akvhshzugazqtx	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:22:46.312
cm60jx85y00alvhshycr1t880	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:22:47.062
cm60k07hl00anvhshos23m7o0	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:25:06.152
cm60k0c9n00aovhsh8y4dvf5u	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:25:12.346
cm60k0kx800apvhsh80mg6oe4	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:25:23.564
cm60k0ltb00aqvhshtqz4krj4	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:25:24.719
cm60k0mom00arvhshaesjhce1	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:25:25.847
cm60k0nf100asvhsh2ur1y8lc	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:25:26.798
cm60k0o5900atvhshtnelu4cl	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:25:27.742
cm60k4b3r00awvhshwu619pzb	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:28:17.463
cm60k4bwq00axvhshnyrx3tbx	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:28:18.506
cm60k4o0f00ayvhsh9og5814e	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:28:34.19
cm60k4r1z00azvhshw6a4ez1r	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:28:38.135
cm60k4rpl00b0vhsh4nxwex8t	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:28:38.986
cm60k4s9300b1vhshyhym8qrl	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:28:39.687
cm60k4syj00b2vhshjcyx4x3u	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:28:40.603
cm60k4thg00b3vhshz55uhrkt	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:28:41.285
cm60k4u4j00b4vhsh4lshl6ke	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:28:42.116
cm60k4up900b5vhshlfbgo3e0	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:28:42.861
cm60k4xcp00b6vhshjaywx0zy	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:28:46.297
cm60k519a00b7vhshqkv0b1zn	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:28:51.358
cm60k526d00b8vhsh277k4mp3	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:28:52.55
cm60k53pn00b9vhshxcgde52y	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:28:54.539
cm60k5vcd00bavhsh2j1h8t6q	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:29:30.349
cm60k8fxs00bcvhshnwagkl6e	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:31:30.352
cm60k8jrp00bdvhshnoscldb4	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:31:35.317
cm60k8njj00bevhsh0jh3d1xy	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:31:40.208
cm60k8q0n00bfvhshg7as65qy	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:31:43.415
cm60k8s1z00bgvhshd1rijw44	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:31:46.055
cm60k8uyr00bhvhshtdvc4eo1	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:31:49.827
cm60k8xh800bivhshdi72t80j	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:31:53.084
cm60k8y6v00bjvhshwm578yi1	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:31:54.007
cm60k8yrr00bkvhshplz9l0tt	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:31:54.759
cm60k8zcq00blvhsh5al410j9	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:31:55.515
cm60k900p00bmvhshkys03fpx	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:31:56.377
cm60k913200bnvhsh908vjvx5	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:31:57.758
cm60k9gev00bovhsh7wx2ewh7	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:32:17.622
cm60k9h8h00bpvhshkw1lvvmd	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:32:18.689
cm60k9hr800bqvhshvs6bewfa	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:32:19.364
cm60k9i6200brvhsh3wvijs1c	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:32:19.898
cm60k9ieb00bsvhshptlgcu8g	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:32:20.195
cm60k9ipk00btvhsh7s55nq69	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:32:20.6
cm60k9ixy00buvhshx71dljpr	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:32:20.902
cm60k9zzi00bvvhsh6xv8in78	kumarmanishch@gmail.com		::ffff:127.0.0.1	2025-01-17 09:32:42.974
cm60ka1jc00bwvhshikmuvmb7	kumarmanishch@gmail.com		::ffff:127.0.0.1	2025-01-17 09:32:45
cm60ka69v00bxvhshgqeelwsh	kumarmanishch@gmail.com		::ffff:127.0.0.1	2025-01-17 09:32:51.14
cm60ka6xc00byvhsh6j6ncabv	kumarmanishch@gmail.com		::ffff:127.0.0.1	2025-01-17 09:32:51.984
cm60ka97v00bzvhshiywsvkfv	kumarmanishch@gmail.com		::ffff:127.0.0.1	2025-01-17 09:32:54.955
cm60ka9sf00c0vhshvzl1s2wa	kumarmanishch@gmail.com		::ffff:127.0.0.1	2025-01-17 09:32:55.696
cm60kaa4i00c1vhshevep52rb	kumarmanishch@gmail.com		::ffff:127.0.0.1	2025-01-17 09:32:56.13
cm60kcjvs00c2vhshlhwp3nxb	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:34:42.088
cm60kcnh800c3vhshbrx8fdgs	d19004@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 09:34:46.749
cm60kf1pn00c5vhsh2h0mi2ms	d19004@students.iitmandi.ac.in		::1	2025-01-17 09:36:38.507
cm60kf7bj00c6vhsh8jprif9b	d19004@students.iitmandi.ac.in		::1	2025-01-17 09:36:45.776
cm60kf83k00c7vhshg4xrnw4v	d19004@students.iitmandi.ac.in		::1	2025-01-17 09:36:46.784
cm60kf8i100c8vhsh6ctigpwg	d19004@students.iitmandi.ac.in		::1	2025-01-17 09:36:47.305
cm60kf8z500c9vhshq1kqen4s	d19004@students.iitmandi.ac.in		::1	2025-01-17 09:36:47.921
cm60kf9i900cavhsh4r48jjyh	d19004@students.iitmandi.ac.in		::1	2025-01-17 09:36:48.61
cm60kfhio00cbvhsh8i0xv16m	d19004@students.iitmandi.ac.in		::1	2025-01-17 09:36:58.991
cm60kfi4500ccvhshwo2qzj3t	d19004@students.iitmandi.ac.in		::1	2025-01-17 09:36:59.765
cm60kfnbl00cdvhsh3dgp6k5w	d19004@students.iitmandi.ac.in		::1	2025-01-17 09:37:06.513
cm60kfwo500cevhshlt8cntaq	d19004@students.iitmandi.ac.in		::1	2025-01-17 09:37:18.629
cm60kfxdc00cfvhshr195eitr	d19004@students.iitmandi.ac.in		::1	2025-01-17 09:37:19.536
cm60kfxwp00cgvhsha8gl71a8	d19004@students.iitmandi.ac.in		::1	2025-01-17 09:37:20.233
cm60kfyfj00chvhsh31a8sth6	d19004@students.iitmandi.ac.in		::1	2025-01-17 09:37:20.911
cm60kfywi00civhshr451k51k	d19004@students.iitmandi.ac.in		::1	2025-01-17 09:37:21.522
cm60kfzdc00cjvhshaweb5zn0	d19004@students.iitmandi.ac.in		::1	2025-01-17 09:37:22.128
cm60kg6e500ckvhshscncwk93	d19004@students.iitmandi.ac.in		::1	2025-01-17 09:37:31.23
cm60kg72m00clvhshw7ofqw3c	d19004@students.iitmandi.ac.in		::1	2025-01-17 09:37:32.11
cm60kg7qw00cmvhsh258ai1wf	d19004@students.iitmandi.ac.in		::1	2025-01-17 09:37:32.985
cm60kgeuu00cnvhshgblypirj	d19004@students.iitmandi.ac.in		::1	2025-01-17 09:37:42.198
cm60kk0dd00cqvhsh15f9asbb	d19004@students.iitmandi.ac.in		::1	2025-01-17 09:40:30.049
cm60ndesz00cuvhshwk1lcykc	d23278@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 10:59:21.011
cm60pynit00czvhshmhcwqfx9	rahul@iitmandi.ac.in		::1	2025-01-17 12:11:51.303
cm60qgg7u00devhshge2ezu8p	saritaiitmandi@gmail.com		::1	2025-01-17 12:25:41.642
cm60qgp8p00dfvhshci35n3nj	saritaiitmandi@gmail.com		::1	2025-01-17 12:25:53.353
cm60qj8bw00dkvhshsthmsicp	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 12:27:51.404
cm60qlwvz00dlvhshdys5jgzu	saritaiitmand@gmail.com		::1	2025-01-17 12:29:56.543
cm60qm5o300dmvhsh90dm7nym	saritaiitmandi@gmail.com		::ffff:127.0.0.1	2025-01-17 12:30:07.923
cm60qn1ow00dnvhshpmstrw3q	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 12:30:49.411
cm60qol7800dwvhsh09d8ymbe	d22040@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 12:32:01.364
cm60rcl2800eavhshirszldhn	21f3002439@ds.study.iitm.ac.in		::ffff:127.0.0.1	2025-01-17 12:50:40.912
cm60rootk00ebvhshg0km8iqk	21f3002439@ds.study.iitm.ac.in		::1	2025-01-17 13:00:05.611
cm60rzwlx00eevhshqvxajkkm	pandeyamit0705@gmail.com		::1	2025-01-17 13:08:48.98
cm60skpkz00eivhshdgalsmpi	ns3410481@gmail.com		::1	2025-01-17 13:24:59.636
cm60sm8ez00fhvhsho68y91l4	aimodel7303@gmail.com		::1	2025-01-17 13:26:10.715
cm60snz4q00fmvhsh2n0vfyob	ns3410481@gmail.com		::1	2025-01-17 13:27:31.994
cm60srh3f00fnvhshyttqyl2x	stemprobe@gmail.com		::ffff:127.0.0.1	2025-01-17 13:30:15.226
cm60szazv00fovhshvfqc043w	D23275@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 13:36:20.569
cm60szbi800fpvhsh6jhyr66o	D23275@students.iitmandi.ac.in		::1	2025-01-17 13:36:21.248
cm60szvy000fqvhshbnokqgqq	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-17 13:36:47.736
cm60t13a900frvhshf6etdx2e	D23275@students.iitmandi.ac.in		::1	2025-01-17 13:37:43.905
cm60t6df700fsvhsh64quh5kk	d21036@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 13:41:50.309
cm60taflm00fuvhshxp85whpn	d22076@students.iitmandi.ac.in		::1	2025-01-17 13:44:59.771
cm60ti17400fxvhshr4iyutuh	maitinkishan@gmail.com		::1	2025-01-17 13:50:54.338
cm60ticnz00fyvhsh9an9wqxv	sarita@iitmandi.ac.in		::1	2025-01-17 13:51:09.216
cm60ttfk800g1vhshyky4bpwm	d22076@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 13:59:46.169
cm60tufp000ggvhshxazivz7z	saritaiitmandi@gmail.com		::1	2025-01-17 14:00:33.012
cm60tyz8200gqvhsho7f1z7f4	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 14:04:04.946
cm60u7j1v00grvhshwg5284yw	sarita@iitmandi.ac.in		::1	2025-01-17 14:10:43.876
cm60ung5200gzvhsh6sehm1gl	rahulrajwanshi678@gmail.com		::ffff:127.0.0.1	2025-01-17 14:23:06.595
cm60uodc500h0vhshonz2zf4l	saritaazad@gmail.com		::ffff:127.0.0.1	2025-01-17 14:23:49.637
cm60uq2jk00h4vhshktffhd2f	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-17 14:25:08.96
cm60us0ja00h5vhsh5o7t86kh	sarita@iitmandi.ac.in		::1	2025-01-17 14:26:39.67
cm60uuctc00h6vhsh2rh1t47u	saritaiitmandi@gmail.com		::ffff:127.0.0.1	2025-01-17 14:28:28.881
cm623d7si00ilvhshh73lujpa	sarita@iitmandi.ac.in		::1	2025-01-18 11:14:51.926
cm623gf3c00imvhshnim01qv0	saritaazad@gmail.com		::1	2025-01-18 11:17:21.384
cm623vkgs00irvhshnlkwgqwt	sarita@iitmandi.ac.in		::1	2025-01-18 11:29:08.174
cm62i9zgs00isvhshcoh8a71g	d23180@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-01-18 18:12:15.415
cm63q07cc00itvhshdani150b	saritaazad@gmail.com		::1	2025-01-19 14:36:22.148
cm63q5u3f00ivvhshfe8tlreg	sarita@iitmandi.ac.in		::1	2025-01-19 14:40:44.954
cm63q6ox100iwvhsh6a6rq4c7	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-19 14:41:24.884
cm64od53y00izvhshi0e7aezz	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-20 06:38:12.719
cm64wf4850002m7hpey3qwc9t	ns3410481@gmail.com		::1	2025-01-20 10:23:41.861
cm653zur30000cc8f5iaajhdr	maitinkishan@gmail.com		::1	2025-01-20 13:55:46.656
cm654387u0001cc8ffk72kspp	aimodel7303@gmail.com		::1	2025-01-20 13:58:24.09
cm6549159002mcc8f6gb9v9dp	maitinkishan@gmail.com		::1	2025-01-20 14:02:54.846
cm65zc7ao002ncc8fq3da5mmg	d22040@students.iitmandi.ac.in		::1	2025-01-21 04:33:10.861
cm66gahii0030cc8f1g4xz150	saritaiitmandi@gmail.com		::1	2025-01-21 12:27:44.278
cm66j8kkn0033cc8fbf2m4ksu	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-21 13:50:13.78
cm66jbh6l0036cc8fq8w57btx	saritaazad@gmail.com		::1	2025-01-21 13:52:29.373
cm66lj73v0038cc8f16e7abqt	sarita@iitmandi.ac.in		::1	2025-01-21 14:54:28.78
cm67upf4q0039cc8f3z9t3jcb	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-22 11:59:01.821
cm67us3nb003acc8fmuk2swmo	saritaazad@gmail.com		::ffff:127.0.0.1	2025-01-22 12:01:06.934
cm687vkqg003bcc8f4iwxp9g1	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-22 18:07:44.037
cm687wgva003ccc8fe4q4s6x7	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-22 18:08:25.701
cm687wk2i003dcc8fdwoaxee2	aimodel7303@gmail.com		::1	2025-01-22 18:08:29.85
cm69f6yn2007icc8f0f7c1goz	aimodel7303@gmail.com		::1	2025-01-23 14:20:18.757
cm69hi44h007jcc8f3itj0ypq	ns3410481@gmail.com		::ffff:127.0.0.1	2025-01-23 15:24:58.323
cm69hmyu7007kcc8fsa9ll27w	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-23 15:28:44.766
cm69i0f9a007lcc8fpfzqjhow	ns3410481@gmail.com		::1	2025-01-23 15:39:12.558
cm69i534k007mcc8fc6yktfh4	stemprobe@gmail.com		::1	2025-01-23 15:42:50.132
cm69i5ckw007ncc8f7sl6jnlt	stemprobe@gmail.com		::1	2025-01-23 15:43:02.385
cm69i7cpm007occ8fq7sax2mi	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-23 15:44:35.852
cm69xb8fi007pcc8fuyd2q0n2	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-01-23 22:47:31.133
cm6aet32h007qcc8f8x8kwmka	saritaiitmandi@gmail.com		::1	2025-01-24 06:57:17.477
cm6aetv8r007rcc8fz2hu5y7z	saritaiitmandi@gmail.com		::1	2025-01-24 06:57:54.027
cm6aeu6w4007scc8fgw2jd2tq	saritaiitmandi@gmail.com		::1	2025-01-24 06:58:09.124
cm6afarwg008gcc8fb3dh9ec1	sarita@iitmandi.ac.in		::1	2025-01-24 07:11:02.832
cm6afcive008hcc8f0y4c588d	saritaazad@gmail.com		::1	2025-01-24 07:12:24.458
cm6awxgv8008icc8fnza6zazz	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-24 15:24:35.08
cm6ay9egq00aicc8fd6m3sqhz	saritaazad@gmail.com		::1	2025-01-24 16:01:51.465
cm6ayg50100ancc8fwxg1bnjd	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-24 16:07:05.795
cm6e28fhh00aocc8fmu6z9u9i	aimodel7303@gmail.com		::1	2025-01-26 20:16:23.116
cm6e28iyk00apcc8fq3ycbqqe	aimodel7303@gmail.com		::1	2025-01-26 20:16:27.645
cm6exrujw0000j9dn67mgc41w	ns3410481@gmail.com		::ffff:127.0.0.1	2025-01-27 10:59:17.218
cm6f7ps4h0020j9dntfprxuom	zyanali056@gmail.com		::1	2025-01-27 15:37:36.899
cm6geqti00021j9dnrp61vbta	21f3002439@ds.study.iitm.ac.in		::ffff:127.0.0.1	2025-01-28 11:42:08.802
cm6gfgnla0023j9dn34kggqxk	21f3002439@ds.study.iitm.ac.in		::ffff:127.0.0.1	2025-01-28 12:02:14.238
cm6gsx5rw0028j9dnnf9latu8	maitinkishan@gmail.com		::ffff:127.0.0.1	2025-01-28 18:18:59.293
cm6gsyc8t0029j9dnqqebreqd	maitinkishan@gmail.com		::1	2025-01-28 18:19:54.365
cm6hvbz9s002aj9dnapat7zxk	21f3002439@ds.study.iitm.ac.in		::1	2025-01-29 12:14:16.102
cm6hx7zfb002bj9dnqvbbf71c	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-01-29 13:07:08.936
cm6j31mnf002gj9dnl8tz7jdv	sarita@iitmandi.ac.in		::1	2025-01-30 08:37:56.305
cm6j32fbu002hj9dncs0h8pdm	sarita@iitmandi.ac.in		::1	2025-01-30 08:38:33.497
cm6jb4am9002kj9dno5o2ohq2	maitinkishan@gmail.com		::1	2025-01-30 12:23:57.617
cm6keisdo00003uhxd82e8fmc	saritaazad@gmail.com		::ffff:127.0.0.1	2025-01-31 06:46:58.849
cm6pjrjd00001krjjopwlwopv	maitinkishan@gmail.com		::ffff:127.0.0.1	2025-02-03 21:12:36.02
cm6qbu3190002krjj1b55yq32	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-04 10:18:24.07
cm6s73wyt0003krjj9x6vwphk	saritaazad@gmail.com		::ffff:127.0.0.1	2025-02-05 17:41:37.034
cm6thaieq0007krjjlqa9e14c	saritaazad@gmail.com		::ffff:127.0.0.1	2025-02-06 15:14:27.109
cm6thasj10008krjj15j9n2xe	saritaazad@gmail.com		::ffff:127.0.0.1	2025-02-06 15:14:40.238
cm6tk21gy0009krjjewvm112s	sarita@iitmandi.ac.in		::1	2025-02-06 16:31:50.754
cm6tk255s000akrjjedsrxnj8	sarita@iitmandi.ac.in		::1	2025-02-06 16:31:55.553
cm6unl4mt0000ppmyb38j11mu	maitinkishan@gmail.com		::1	2025-02-07 10:58:26.33
cm6urvrbj0004ppmydna91pwz	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-07 12:58:40.766
cm6urwn330005ppmy56113moc	saritaazad@gmail.com		::ffff:127.0.0.1	2025-02-07 12:59:21.951
cm6w4yv7d0006ppmyjwogaxgn	21f3002439@ds.study.iitm.ac.in		::ffff:127.0.0.1	2025-02-08 11:52:46.931
cm6w5eljl0007ppmygwuhjptd	sarita@iitmandi.ac.in		::1	2025-02-08 12:05:00.932
cm6w5en1t0008ppmy3vr37lze	sarita@iitmandi.ac.in		::1	2025-02-08 12:05:02.898
cm6w5eq7p0009ppmyn5zka041	sarita@iitmandi.ac.in		::1	2025-02-08 12:05:06.998
cm6w5i9wv000appmyh5rio8qa	21f3002439@ds.study.iitm.ac.in		::ffff:127.0.0.1	2025-02-08 12:07:52.495
cm6w7nu07000bppmykwqaejwk	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-08 13:08:11.028
cm6w7qahl000cppmyz8cjr4q6	saritaiitmandi@gmail.com		::ffff:127.0.0.1	2025-02-08 13:10:05.721
cm6waf80u000dppmy7de0nbrc	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-08 14:25:28.142
cm6wakmui000eppmyt9tlarp6	saritaiitmandi@gmail.com		::1	2025-02-08 14:29:40.649
cm6wbs2vi000fppmybl720kzq	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-08 15:03:27.606
cm6yvfxn1000kppmy3ek8atfl	maitinkishan@gmail.com		::1	2025-02-10 09:49:25.61
cm6za9ojq000lppmyxjt1zvc9	navinsinghrangar@gmail.com		::1	2025-02-10 16:44:28.136
cm6za9q8x000mppmy9wnqff0s	navinsinghrangar@gmail.com		::ffff:127.0.0.1	2025-02-10 16:44:30.368
cm6zcnbn0000nppmya5wpqniu	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-02-10 17:51:03.836
cm71y3pa3000qppmys9w6uv8v	sarita@iitmandi.ac.in		::1	2025-02-12 13:27:12.273
cm7auvs9900023vk4pjbpa6lu	zyanali056@gmail.com		::ffff:127.0.0.1	2025-02-18 19:06:59.661
cm7avmq0w0000ci0uea5a1i1f	zyanali056@gmail.com		::1	2025-02-18 19:27:56.481
cm7avx1f90006ci0ub28rk263	zyanali056@gmail.com		::ffff:127.0.0.1	2025-02-18 19:35:57.8
cm7bnd0jt0007ci0uywwq15wb	2023meb1400@iitrpr.ac.in		::1	2025-02-19 08:24:12.783
cm7bnd53y0008ci0u20777lw4	2023meb1400@iitrpr.ac.in		::1	2025-02-19 08:24:18.718
cm7bnoddj000aci0upuwhmjxd	sarita@iitmandi.ac.in		::1	2025-02-19 08:33:02.632
cm7bntv57000dci0u5sok3y7r	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 08:37:18.955
cm7bo9o18000gci0uqhebg68y	sarita@iitmandi.ac.in		::1	2025-02-19 08:49:36.219
cm7bo9t0s000hci0u62seveq1	sarita@iitmandi.ac.in		::1	2025-02-19 08:49:42.701
cm7boa1k9000ici0upudy3pw3	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 08:49:53.768
cm7boahzj000jci0uzbzunw3a	sarita@iitmandi.ac.in		::1	2025-02-19 08:50:15.055
cm7boghzc000kci0us0at228p	sarita@iitmandi.ac.in		::1	2025-02-19 08:54:54.968
cm7bohmq2000lci0umu3l5i3k	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 08:55:47.786
cm7boiivd000mci0ucw4a97lu	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 08:56:29.449
cm7bolafd000nci0u64i58lch	sarita@iitmandi.ac.in		::1	2025-02-19 08:58:38.473
cm7bolfbb000oci0udbaj4fi2	sarita@iitmandi.ac.in		::1	2025-02-19 08:58:44.807
cm7bolhw5000pci0uznxsyhky	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 08:58:48.149
cm7bos2x7000qci0ugq17qmsa	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 09:03:55.318
cm7bos9k9000rci0u8dlvewru	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 09:04:03.945
cm7bosapn000sci0uf5rl3l90	sarita@iitmandi.ac.in		::1	2025-02-19 09:04:05.435
cm7bp882w000tci0us0otyv2q	sarita@iitmandi.ac.in		::1	2025-02-19 09:16:28.507
cm7bpge26000uci0ufn892ix0	zyanali056@gmail.com		::ffff:127.0.0.1	2025-02-19 09:22:49.502
cm7bphdvp000vci0uhg5kmuws	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 09:23:35.94
cm7bphjip000wci0uvb9u3mqp	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 09:23:43.25
cm7bphpd0000xci0uc1r635az	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 09:23:50.82
cm7bphrfd000yci0u3bvvy86m	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 09:23:53.496
cm7bpjmce000zci0u61ee4iyw	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 09:25:20.222
cm7bpjq0y0010ci0usv1mpx22	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 09:25:24.994
cm7bpjtfx0011ci0u4h55szev	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 09:25:29.421
cm7bpjx3q0012ci0u8m1n0fl3	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 09:25:34.166
cm7bpk2j50013ci0u741z359c	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 09:25:41.201
cm7bpma570017ci0uyug8rrds	mobiletech056@gmail.com		::ffff:127.0.0.1	2025-02-19 09:27:24.379
cm7bpoh12001cci0uyj9411bu	zyanali056@gmail.com		::1	2025-02-19 09:29:06.614
cm7bppmbh001fci0uen1yu62y	zyanali056@gmail.com		::1	2025-02-19 09:30:00.125
cm7bpwj38001gci0umoiyyvna	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 09:35:22.516
cm7bq6wik001hci0uszf1ds5e	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 09:43:26.478
cm7bq7135001ici0uilegby55	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 09:43:32.418
cm7bs0ob0001jci0uhzpnap3r	sarita@iitmandi.ac.in		::1	2025-02-19 10:34:35.127
cm7bs0xf0001kci0ua11ahrem	sarita@iitmandi.ac.in		::1	2025-02-19 10:34:46.956
cm7bs0yho001lci0ufbxayc28	sarita@iitmandi.ac.in		::1	2025-02-19 10:34:48.348
cm7bs13jo001mci0uwt4xydif	sarita@iitmandi.ac.in		::1	2025-02-19 10:34:54.899
cm7bs14md001nci0uik49lljj	sarita@iitmandi.ac.in		::1	2025-02-19 10:34:56.294
cm7bs15im001oci0ucqp0yoow	sarita@iitmandi.ac.in		::1	2025-02-19 10:34:57.455
cm7bs16nr001pci0ui3fjyf05	sarita@iitmandi.ac.in		::1	2025-02-19 10:34:58.936
cm7bux60g001sci0ujwgv5ha0	2023meb1400@iitrpr.ac.in		::ffff:127.0.0.1	2025-02-19 11:55:50.32
cm7bvp19b001tci0udwtj0c6z	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 12:17:30.513
cm7bvpayj001uci0u1jvs8geq	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 12:17:43.099
cm7bxnrm9001vci0um4ollty3	21f3002439@ds.study.iitm.ac.in		::ffff:127.0.0.1	2025-02-19 13:12:30.59
cm7bxntik001wci0unyyl3339	21f3002439@ds.study.iitm.ac.in		::ffff:127.0.0.1	2025-02-19 13:12:33.068
cm7bxnwqn001xci0uald0bel9	21f3002439@ds.study.iitm.ac.in		::ffff:127.0.0.1	2025-02-19 13:12:37.247
cm7bxreho0022ci0ul6u2zxy2	pamit7d@gmail.com		::ffff:127.0.0.1	2025-02-19 13:15:20.219
cm7bxzdej0027ci0ut01krxqk	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 13:21:32.045
cm7bxzen40028ci0uit0y3mzu	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 13:21:33.665
cm7bxzi060029ci0uncd5foze	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 13:21:38.023
cm7by3rc1002aci0urlt1eqvh	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 13:24:56.737
cm7by8gqd002dci0uttcbj5yj	iitmchatgpt@gmail.com		::1	2025-02-19 13:28:36.277
cm7by8qvj002eci0usadv4oqb	iitmchatgpt@gmail.com		::1	2025-02-19 13:28:49.424
cm7c3r9il002jci0uclecbhpq	sarita@iitmandi.ac.in		::1	2025-02-19 16:03:11.439
cm7c3rh8g002kci0u6x1sp9c1	sarita@iitmandi.ac.in		::1	2025-02-19 16:03:21.472
cm7c3rmzj002lci0ud9y2z2nh	sarita@iitmandi.ac.in		::1	2025-02-19 16:03:28.926
cm7c3ro8h002mci0u1qkujkg0	sarita@iitmandi.ac.in		::1	2025-02-19 16:03:30.546
cm7c4dbc5002oci0uqo1jkmyh	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 16:20:20.262
cm7c4det4002pci0ui4z24dvb	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-19 16:20:24.76
cm7cx8s06002uci0u1h9j8z5j	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-20 05:48:37.417
cm7d3lnhp0031ci0u5igmvh00	sarita@iitmandi.ac.in		::1	2025-02-20 08:46:35.801
cm7d4jeu10032ci0usb8iy870	2023meb1400@iitrpr.ac.in		::ffff:127.0.0.1	2025-02-20 09:12:50.891
cm7d8oxdc003dci0uvu4f950d	mobiletech056@gmail.com		::ffff:127.0.0.1	2025-02-20 11:09:06.652
cm7enrdaj003gci0u19jjbnak	saritaazad@gmail.com		::1	2025-02-21 10:58:41.034
cm7eoakb2003qci0uyq0pu42c	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-21 11:13:36.574
cm7eobb3c003tci0ux5cfek1u	saritaazad@gmail.com		::ffff:127.0.0.1	2025-02-21 11:14:11.303
cm7g5kceb000cso89ra15pmal	saritaazad@gmail.com		::1	2025-02-22 12:04:52.502
cm7g5t7jd000eso89z4hxccys	sarita@iitmandi.ac.in		::1	2025-02-22 12:11:46.136
cm7g5vmh8000fso89v4shkc60	saritaazad@gmail.com		::1	2025-02-22 12:13:38.828
cm7g5x1vx000hso8999462yur	sarita@iitmandi.ac.in		::1	2025-02-22 12:14:45.452
cm7ga4cef000lso89agq8gw7v	sarita@iitmandi.ac.in		::1	2025-02-22 14:12:24.106
cm7ga6iza000pso899i99kmg3	saritaazad@gmail.com		::1	2025-02-22 14:14:05.973
cm7ga9r50000qso89ur7lnp22	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-22 14:16:36.516
cm7gacgw90011so89jko4zto1	saritaazad@gmail.com		::ffff:127.0.0.1	2025-02-22 14:18:43.188
cm7gadc6f0016so89r756u30d	sarita@iitmandi.ac.in		::1	2025-02-22 14:19:23.75
cm7gaety40019so89eshqq5of	saritaazad@gmail.com		::ffff:127.0.0.1	2025-02-22 14:20:33.436
cm7gahicb001eso89okqgip95	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-22 14:22:38.362
cm7gaj9u2001hso89ak4z166i	saritaazad@gmail.com		::1	2025-02-22 14:24:00.633
cm7gamq3w001iso89eo5gedmv	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-22 14:26:41.707
cm7h6obeo001nso89gpwnfkm5	rahul@iitmandi.ac.in		::1	2025-02-23 05:23:43.633
cm7h6od44001oso89vp1f621y	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-23 05:23:45.892
cm7h6oeap001pso893vt56cq1	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-23 05:23:47.425
cm7h6p52l001rso89jfrhh5rt	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-23 05:24:22.125
cm7h6qiml001tso89cs6kckmu	rahul@iitmandi.ac.in		::1	2025-02-23 05:25:26.349
cm7h6si0d001uso89i0az9p8s	saritaazad@gmail.com		::ffff:127.0.0.1	2025-02-23 05:26:58.86
cm7h6v01t001vso89yx8d7um6	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-23 05:28:55.536
cm7h6ylvm001wso893majsrto	saritaazad@gmail.com		::ffff:127.0.0.1	2025-02-23 05:31:43.81
cm7h7ju7z002qso89pydmod8y	vaish.rahul@gmail.com		::ffff:127.0.0.1	2025-02-23 05:48:14.399
cm7h7lpq9002rso89li20tq0x	vaish.rahul@gmail.com		::1	2025-02-23 05:49:41.876
cm7h7njp3002wso898mg3f0a3	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-23 05:51:07.383
cm7hiyt2s002xso892vrhfh84	saritaazad@gmail.com		::1	2025-02-23 11:07:48.511
cm7humbv0002yso89fok2j8kf	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-23 16:34:01.702
cm7k55o0e0034so89e019ypv5	saritaiitmandi@gmail.com		::ffff:127.0.0.1	2025-02-25 07:04:32.462
cm7k6it4f003bso89tjugk8fe	sarita@iitmandi.ac.in		::1	2025-02-25 07:42:45.216
cm7k6jrvg003cso899m5n2nzv	saritaazad@gmail.com		::ffff:127.0.0.1	2025-02-25 07:43:30.268
cm7mv32l00000d9lorndgw52i	sarita@iitmandi.ac.in		::1	2025-02-27 04:45:53.736
cm7mxh35o0001d9lonw671sou	rahul@iitmandi.ac.in		::1	2025-02-27 05:52:46.895
cm7mxh5te0002d9lo67kssark	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-27 05:52:50.354
cm7mxhcij0003d9loihggyabn	rahul@iitmandi.ac.in		::1	2025-02-27 05:52:59.036
cm7mxhlra0004d9lok50rv1ko	rahul@iitmandi.ac.in		::1	2025-02-27 05:53:11.014
cm7mxhrs90005d9lo33xv0kq4	rahul@iitmandi.ac.in		::1	2025-02-27 05:53:18.825
cm7mxhvzb0006d9lo5h404890	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-27 05:53:24.263
cm7mxhwrt0007d9lonmhv78bp	rahul@iitmandi.ac.in		::1	2025-02-27 05:53:25.29
cm7mxj4q20009d9locg6ywmp0	rahul@iitmandi.ac.in		::1	2025-02-27 05:54:22.25
cm7mz01ee0015d9low4rgv04z	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-02-27 06:35:30.687
cm7n5nni70016d9lorsw6d43r	saritaazad@gmail.com		::1	2025-02-27 09:41:50.12
cm7n5pbiu0017d9lozm6qqujh	saritaiitmandi@gmail.com		::ffff:127.0.0.1	2025-02-27 09:43:07.926
cm7n6ktmx0018d9lozm5eibfd	saritaazad@gmail.com		::1	2025-02-27 10:07:37.721
cm7n6n0or0019d9lo724hdgq3	sarita@iitmandi.ac.in		::1	2025-02-27 10:09:20.187
cm7n7clgg0025d9lof3habiq6	saritaazad@gmail.com		::1	2025-02-27 10:29:13.489
cm7n7ougw002ed9loeshjj5rp	saritaiitmandi@gmail.com		::ffff:127.0.0.1	2025-02-27 10:38:45.04
cm7n7wu62002fd9lo8acn9pv0	sarita@iitmandi.ac.in		::1	2025-02-27 10:44:57.9
cm7ooci6s002ld9logj5l8q2n	mobiletech056@gmail.com		::1	2025-02-28 11:12:48.796
cm7opat7x002rd9lokuoxwp3x	zyanali056@gmail.com		::1	2025-02-28 11:39:29.517
cm7pydke7002vd9lov925xbbw	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-03-01 08:41:20.767
cm7q13tuf002wd9losdvhxulh	zyanali056@gmail.com		::1	2025-03-01 09:57:45.286
cm7q3q13t002xd9lonqktsnzb	mobiletech056@gmail.com		::1	2025-03-01 11:11:00.36
cm7q3qd84002yd9lo1wm8qnfu	mobiletech056@gmail.com		::1	2025-03-01 11:11:16.084
cm7u4oqei002zd9loz3675zy2	saritaiitmandi@gmail.com		::1	2025-03-04 06:49:04.147
cm7u4x4rn003cd9lo3laz0orz	sarita@iitmandi.ac.in		::1	2025-03-04 06:55:36.012
cm7u50p07003dd9lox0jvz67p	saritaazad@gmail.com		::1	2025-03-04 06:58:22.23
cm7u5cl6o003id9loggqab3tr	saritaiitmandi@gmail.com		::1	2025-03-04 07:07:37.136
cm7u5t92f003ld9lon86xe4nq	saritaazad@gmail.com		::ffff:127.0.0.1	2025-03-04 07:20:34.583
cm7u5x1sv003md9louxqpjbzm	saritaiitmandi@gmail.com		::ffff:127.0.0.1	2025-03-04 07:23:31.807
cm7u64caf003nd9lodhbnrrev	sarita@iitmandi.ac.in		::1	2025-03-04 07:29:11.976
cm7u68v14003od9lom3ynjb1f	saritaiitmandi@gmail.com		::ffff:127.0.0.1	2025-03-04 07:32:42.904
cm7u69zrp003pd9lo0747gfod	sarita@iitmandi.ac.in		::1	2025-03-04 07:33:35.701
cm7u6bwta003sd9loul9c8gol	saritaiitmandi@gmail.com		::1	2025-03-04 07:35:05.168
cm7u6co2l003td9loriu17cr6	sarita@iitmandi.ac.in		::1	2025-03-04 07:35:40.509
cm7u6fgyr003ud9loqexa0s09	saritaiitmandi@gmail.com		::ffff:127.0.0.1	2025-03-04 07:37:51.267
cm7u6jbsj0041d9lomnw93cwp	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-03-04 07:40:51.17
cm7u6jycw0046d9loqoh80x2x	saritaiitmandi@gmail.com		::1	2025-03-04 07:41:20.431
cm7u6mecc0047d9low8h6r9gr	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-03-04 07:43:14.46
cm7u6nuw90048d9lodj2svv2g	saritaiitmandi@gmail.com		::ffff:127.0.0.1	2025-03-04 07:44:22.569
cm7u8gos70049d9lopaptnuoo	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-03-04 08:34:47.273
cm7u8h51o004ad9lo9j42b5km	saritaazad@gmail.com		::1	2025-03-04 08:35:08.363
cm7u8lojc004bd9lopysycgug	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-03-04 08:38:40.248
cm7zydoih004fd9lof7vphjbt	nikhil.sahni321@gmail.com		::1	2025-03-08 08:39:07.865
cm87lnhyd0054d9lo3k0q4ev6	zyanali056@gmail.com		::1	2025-03-13 17:05:00.288
cm87lofg00055d9lo83jmi4uu	zyanali056@gmail.com		::ffff:127.0.0.1	2025-03-13 17:05:43.728
cm87loiml0056d9losqdh4hnh	zyanali056@gmail.com		::ffff:127.0.0.1	2025-03-13 17:05:47.853
cm87lq7uc0058d9lodww3ziwc	zyanali056@gmail.com		::1	2025-03-13 17:07:07.187
cm87lqaxd0059d9looxpkewak	zyanali056@gmail.com		::1	2025-03-13 17:07:11.185
cm87lu46h005bd9loqqlnrcrd	zyanali056@gmail.com		::1	2025-03-13 17:10:09.05
cm87lu762005cd9locqlqa14h	zyanali056@gmail.com		::1	2025-03-13 17:10:12.938
cm87lubyh005dd9lo9pn8vahh	zyanali056@gmail.com		::1	2025-03-13 17:10:19.145
cm87luefa005ed9lo9uczt9ho	zyanali056@gmail.com		::1	2025-03-13 17:10:22.342
cm87luxvy005fd9loo7j9d7y0	zyanali056@gmail.com		::ffff:127.0.0.1	2025-03-13 17:10:47.566
cm87lvm7s005gd9lotvziij3v	zyanali056@gmail.com		::ffff:127.0.0.1	2025-03-13 17:11:19.096
cm8e27fo5005jd9lo1zv2b75s	adityag.msdsm02@iimamritsar.ac.in		::1	2025-03-18 05:35:01.397
cm8etg3sk005od9loa9ar7qli	s23006@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-03-18 18:17:35.51
cm8etgc1j005pd9lofiib3bd5	s23006@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-03-18 18:17:46.231
cm8etgx1i005qd9lo8nm05kg7	s23006@students.iitmandi.ac.in		::1	2025-03-18 18:18:13.446
cm8exvfvc000015qeeoa3dsjy	adityag.msdsm02@iimamritsar.ac.in		::1	2025-03-18 20:21:29.485
cm8fjd33i000086v89f0myi2d	ankursuri@gmail.com		::1	2025-03-19 06:23:04.686
cm8fn7uuz000186v8fuwkmcdp	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-03-19 08:10:59.16
cm8g56ljw000e86v80z8ul6up	ankursuri@gmail.com		::ffff:127.0.0.1	2025-03-19 16:33:53.564
cm8g56o4b000f86v81hyr0pbd	ankursuri@gmail.com		::ffff:127.0.0.1	2025-03-19 16:33:56.891
cm8hq3o2s000k86v8308ve0uu	ms23030@iisermohali.ac.in		::1	2025-03-20 19:07:14.98
cm8id9xmz000z86v8ticko2jy	sarita@iitmandi.ac.in		::1	2025-03-21 05:55:58.443
cm8iluz9k001686v8a55279e0	kaursarab97@gmail.com		::1	2025-03-21 09:56:17.288
cm8joasd3003z86v8gmbcnzro	ms23030@iisermohali.ac.in		::ffff:127.0.0.1	2025-03-22 03:52:20.221
cm8jzbefy004486v84lwuj512	ms23030@iisermohali.ac.in		::ffff:127.0.0.1	2025-03-22 09:00:44.611
cm8lsoqm5004586v8x25t3vkt	ms23030@iisermohali.ac.in		::1	2025-03-23 15:30:41.856
cm8nyt6mn0000qkvpts8af21d	kaursarab97@gmail.com		::ffff:127.0.0.1	2025-03-25 03:57:39.407
cm8ohy29q000rqkvpjfbrlecg	zyanali056@gmail.com		::ffff:127.0.0.1	2025-03-25 12:53:19.717
cm8q0kh4x000sqkvpok5r6rup	sarita@iitmandi.ac.in		::1	2025-03-26 14:22:24.676
cm8r0o5oz000yqkvprbxwj0s3	vermanitisha43@gmail.com		::1	2025-03-27 07:13:02.675
cm8siw2ph0015qkvpyvlk0njz	udits0531@gmail.com		::1	2025-03-28 08:30:51.317
cm8wdeew40019qkvpwv7ldr21	pratikintoliya07@gmail.com		::ffff:127.0.0.1	2025-03-31 01:08:13.925
cm8xhmtyb001mqkvpahureiw4	pratikintoliya07@gmail.com		::1	2025-03-31 19:54:31.304
cm8xzjnx7001pqkvp41p2ayhw	sreshthamukherjee2401@gmail.com		::1	2025-04-01 04:15:56.635
cm8xzjt97001qqkvppt1c0yqb	sreshthamukherjee2401@gmail.com		::1	2025-04-01 04:16:03.547
cm8xzk6m1001rqkvpk3ose21v	sreshthamukherjee2401@gmail.com		::1	2025-04-01 04:16:20.857
cm8xzlw3r001tqkvpe675g2bj	sreshthamukherjee2401@gmail.com		::ffff:127.0.0.1	2025-04-01 04:17:40.551
cm8y0xvgw0021qkvph9eecl3z	pk23mmb0a65@student.nitw.ac.in		::ffff:127.0.0.1	2025-04-01 04:54:59.215
cm8y11q940023qkvpgeyuc0qa	kotwalvishal563@gmail.com		::ffff:127.0.0.1	2025-04-01 04:57:59.08
cm8y2mqud0028qkvpy6mgehxh	pranava.ip.23@nitj.ac.in		::ffff:127.0.0.1	2025-04-01 05:42:19.236
cm8y51jxl002bqkvpcqq94e1n	atoshighosh81@gmail.com		::1	2025-04-01 06:49:49.334
cm8y58iwz002dqkvp3ehminwx	atoshighosh81@gmail.com		::ffff:127.0.0.1	2025-04-01 06:55:14.627
cm8y5b0wi002eqkvp8jmwbrtx	atoshighosh81@gmail.com		::1	2025-04-01 06:57:11.249
cm8y8x4a4002vqkvp192giwxf	as23mmb0a05@student.nitw.ac.in		::1	2025-04-01 08:38:20.908
cm8ykhe6g003bqkvp58rsq7to	ARYANDRACHOUHAN@GMAIL.COM		::1	2025-04-01 14:02:02.632
cm8z8acf8003eqkvpn76ti3nr	pratikintoliya07@gmail.com		::1	2025-04-02 01:08:24.506
cm915nohk003gqkvp94u37ype	mobiletech056@gmai.com		::1	2025-04-03 09:30:20.155
cm915ntqa003hqkvpaf0g2b3z	mobiletech056@gmai.com		::1	2025-04-03 09:30:27.011
cm915nxwg003iqkvpnahrrvvc	mobiletech056@gmai.com		::1	2025-04-03 09:30:32.416
cm915nz0k003jqkvp7r3micnt	mobiletech056@gmai.com		::1	2025-04-03 09:30:33.86
cm91mou0a003nqkvpsa9smhqm	v31102002s@gmail.com		::ffff:127.0.0.1	2025-04-03 17:27:07.498
cm92e5cr9003yqkvpdakln1hx	saritaazad@gmail.com		::ffff:127.0.0.1	2025-04-04 06:15:47.902
cm92ec5a70041qkvpra4rls7u	vaish.rahul@gmail.com		::1	2025-04-04 06:21:04.816
cm92exyfr004dqkvpox7oqo43	sarita@iitmandi.ac.in		::1	2025-04-04 06:38:02.378
cm92ez7w1004iqkvpe160qp2y	saritaazad@gmail.com		::ffff:127.0.0.1	2025-04-04 06:39:01.296
cm92f3n5v004lqkvp4ofo7nuv	Rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-04 06:42:27.714
cm92f40dk004mqkvp8eatyy0a	Rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-04 06:42:44.84
cm92fkyvi004nqkvpmpvm0vqc	Rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-04 06:55:56.023
cm92ftj8b004pqkvpz363q2fp	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-04 07:02:35.662
cm92p2sb90057qkvpytlfxxo0	saritaiitmandi@gmail.com		::ffff:127.0.0.1	2025-04-04 11:21:43.866
cm92pjfse005cqkvpyjvu31j5	saritaazad@gmail.com		::ffff:127.0.0.1	2025-04-04 11:34:40.798
cm92xtrbq005eqkvpzaiuhmvx	Rahul@iitmandi.ac.in		::1	2025-04-04 15:26:39.254
cm92xu56n005fqkvpksxcpoph	rahul@iitmandi.ac.in		::1	2025-04-04 15:26:57.215
cm92xyleu005gqkvpcqdlb800	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-04 15:30:24.869
cm92xzk0o005hqkvpbyeh286j	ankursuri@gmail.com		::1	2025-04-04 15:31:09.72
cm92xzqf3005iqkvpr76ruhdb	ankursuri@gmail.com		::1	2025-04-04 15:31:18.016
cm943cp18005jqkvpb5q8zmey	cv23mmb0a44@student.nitw.ac.in		::ffff:127.0.0.1	2025-04-05 10:49:06.953
cm943jwsf005nqkvpb4yxo0mk	cv23mmb0a44@student.nitw.ac.in		::ffff:127.0.0.1	2025-04-05 10:54:43.646
cm943ly5f005oqkvpq6usnex1	rahul@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-05 10:56:18.723
cm943zuym005wqkvplioqnct9	sarita@iitmandi.ac.in		::1	2025-04-05 11:07:07.757
cm9440q2m005xqkvp51v13n2o	saritaazad@gmail.com		::ffff:127.0.0.1	2025-04-05 11:07:48.094
cm94443od0060qkvp1x9e0xqe	sarita@iitmandi.ac.in		::1	2025-04-05 11:10:25.692
cm94477zd0061qkvp81kncjze	saritaazad@gmail.com		::ffff:127.0.0.1	2025-04-05 11:12:51.229
cm944af900062qkvpuoapzo2f	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-05 11:15:20.627
cm945p7p60088qkvp8hopyuu8	saritaazad@gmail.com		::1	2025-04-05 11:54:50.285
cm945qwlg008dqkvpg4bpmoxv	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-05 11:56:09.219
cm945sbnw008gqkvpfj8lj7sz	saritaazad@gmail.com		::1	2025-04-05 11:57:15.404
cm945w61g008lqkvp7ofi2z6b	sarita@iitmandi.ac.in		::1	2025-04-05 12:00:14.724
cm9460kyz008oqkvpcnqeswal	saritaazad@gmail.com		::1	2025-04-05 12:03:40.714
cm94660nm008pqkvpbwnxp1o8	sarita@iitmandi.ac.in		::1	2025-04-05 12:07:54.308
cm9469xy1008qqkvpajgpvszp	saritaazad@gmail.com		::1	2025-04-05 12:10:57.432
cm946b6mg008tqkvps4194fc3	rahul@iitmandi.ac.in		::1	2025-04-05 12:11:55.335
cm946dxmt008uqkvp4wl13x8w	saritaazad@gmail.com		::ffff:127.0.0.1	2025-04-05 12:14:03.64
cm947ks41008vqkvpkobtzpsr	sarita@iitmandi.ac.in		::1	2025-04-05 12:47:22.692
cm94glfj4008xqkvp2k7r9r8q	v31102002s@gmail.com		::ffff:127.0.0.1	2025-04-05 16:59:49.576
cm95lmz9q009gqkvpjzzbsqfd	raj@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-06 12:08:46.094
cm95ln29f009hqkvpm8uxxnqc	raj@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-06 12:08:49.972
cm96vppj1009lqkvp2ig6klig	dharmendrapal5011@gmail.com		::ffff:127.0.0.1	2025-04-07 09:38:35.773
cm97acgnw009pqkvppuhfpk4y	ankursuri@gmail.com		::ffff:127.0.0.1	2025-04-07 16:28:11.962
cm97adunw009qqkvpve071zeg	ankursuri@gmail.com		::ffff:127.0.0.1	2025-04-07 16:29:16.796
cm97ae3kj009rqkvp33tyzk92	ankursuri@gmail.com		::ffff:127.0.0.1	2025-04-07 16:29:28.339
cm97douw7009sqkvpsd9gdnv8	atoshighosh81@gmail.com		::1	2025-04-07 18:01:49.139
cm97e6eie009vqkvpq2juegij	Pratikintoliya07@gmail.com		::ffff:127.0.0.1	2025-04-07 18:15:27.719
cm97e6hew009wqkvpczq08hek	Pratikintoliya07@gmail.com		::ffff:127.0.0.1	2025-04-07 18:15:31.496
cm97e6qxf009xqkvp7yn0lein	Pratikintoliya07@gmail.com		::1	2025-04-07 18:15:43.827
cm97e6sv4009yqkvpvt2e1tm8	Pratikintoliya07@gmail.com		::1	2025-04-07 18:15:46.336
cm97eeifr009zqkvp3sbvvs4s	v31102002s@gmail.com		::ffff:127.0.0.1	2025-04-07 18:21:46.056
cm97f1qsb00a0qkvpbqd2qndc	pratikintoliya07@gmail.com		::1	2025-04-07 18:39:49.965
cm988mj9v00a1qkvpunc15x64	ankursuri@gmail.com		::ffff:127.0.0.1	2025-04-08 08:27:48.85
cm98xmcat00a2qkvpj70frvy9	ankursuri@gmail.com		::1	2025-04-08 20:07:30.219
cm98xnsot00a4qkvpu6oqe3lf	ankursuri@gmail.com		::1	2025-04-08 20:08:38.141
cm99kb70w00a8qkvpjr4uk987	tanmay@iitmandi.ac.in		::1	2025-04-09 06:42:41.347
cm99ml4sq00adqkvpcpn8tg7l	ankursuri@gmail.com		::1	2025-04-09 07:46:24.19
cm99motl200aeqkvpd1k0pb41	sarita@iitmandi.ac.in		::1	2025-04-09 07:49:16.357
cm99oka9y00afqkvprswhgopm	zyanali056@gmail.com		::ffff:127.0.0.1	2025-04-09 08:41:43.922
cm99okgsp00agqkvpz0zp9r78	mobiletech056@gmail.com		::1	2025-04-09 08:41:52.393
cm99okko000ahqkvp54kd7k3p	mobiletech056@gmail.com		::1	2025-04-09 08:41:57.408
cm99okn2800aiqkvpwf598ny9	mobiletech056@gmail.com		::ffff:127.0.0.1	2025-04-09 08:42:00.511
cm99okt1t00alqkvphe00svy0	mobiletech056@gmail.com		::ffff:127.0.0.1	2025-04-09 08:42:08.274
cm99p1wp700byqkvptx0gh15e	saritaazad@gmail.com		::1	2025-04-09 08:55:26.14
cm99pamt400bzqkvp2a1zlyuo	sarita@iitmandi.ac.in		::1	2025-04-09 09:02:13.224
cm99srwup00c0qkvpyti1pjmt	zyanali056@gmail.com		::1	2025-04-09 10:39:38.23
cm99ss10200c1qkvpjo3vvfhl	prof@gmail.com		::1	2025-04-09 10:39:43.635
cm99tbos900c2qkvpw22iocyp	rishikesh@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-09 10:55:00.905
cm99u940r00c5qkvp5r9g62ln	rishikesh@iitmandi.ac.in		::1	2025-04-09 11:21:00.315
cm99zkeee0000d5ab0lrm7hg1	zyanali056@gmail.com		::ffff:127.0.0.1	2025-04-09 13:49:45.062
cm99zkgnq0001d5abaqpslnq8	zyanali056@gmail.com		::ffff:127.0.0.1	2025-04-09 13:49:47.99
cm9avk8930006d5abdw64pbrj	imharishnamdev02@gmail.com		::1	2025-04-10 04:45:24.807
cm9b31uq9000fd5abfgg7f3qk	sharmavs9205@gmail.com		::1	2025-04-10 08:15:04.401
cm9b669br000vd5ab083uwyyf	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-10 09:42:28.766
cm9ccr0g10018d5ab9suxx52g	rishikesh@iitmandi.ac.in		::1	2025-04-11 05:34:20.911
cm9ccr5ka0019d5abyd2onyce	rishikesh@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-11 05:34:27.562
cm9ccrdgq001cd5ab6qujk10i	rishikesh@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-11 05:34:37.802
cm9ccrgxn001dd5ab62pwlwyv	rishikesh@iitmandi.ac.in		::1	2025-04-11 05:34:42.3
cm9ccsbhm001ed5abct45bkgd	rishikesh@iitmandi.ac.in		::1	2025-04-11 05:35:21.897
cm9ccu4ml001gd5ab15n2alin	rishikesh@iitmandi.ac.in		::1	2025-04-11 05:36:46.317
cm9ccu75f001hd5ab133mnwk6	rishikesh@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-11 05:36:49.587
cm9ccusc3001id5abo4ubu76o	rishikesh@iitmandi.ac.in		::1	2025-04-11 05:37:17.043
cm9cdbith001od5abefws2tn5	pratikintoliya07@gmail.com		::1	2025-04-11 05:50:17.846
cm9cdklrf002qd5abnjtb3frc	kaursarab97@gmail.com		::1	2025-04-11 05:57:21.565
cm9cdq5de003cd5abcm8byajr	saritaazad@gmail.com		::1	2025-04-11 06:01:40.274
cm9cdqtdg003dd5ab4eas06jk	sarita@iitmandi.ac.in		::1	2025-04-11 06:02:11.38
cm9cdqviz003ed5aba8q52lbu	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-11 06:02:14.171
cm9ce0aco003td5aboixvrlm8	ayushkumar23@iiserb.ac.in		::ffff:127.0.0.1	2025-04-11 06:09:33.272
cm9cetuzl0058d5abrcpu91jl	ayushkumar23@iiserb.ac.in		::ffff:127.0.0.1	2025-04-11 06:32:33.04
cm9civalt006ld5ab9wwh31t8	ayushkumar23@iiserb.ac.in		::ffff:127.0.0.1	2025-04-11 08:25:38.385
cm9clq4us006md5aby99fex6h	ayushkumar23@iiserb.ac.in		::1	2025-04-11 09:45:36.511
cm9cpi2mg006nd5abbsyr1cqc	dharmendrapal5011@gmail.com		::ffff:127.0.0.1	2025-04-11 11:31:18.83
cm9cr2yk0006rd5abb85t6zum	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-11 12:15:32.949
cm9cyq1w3006xd5abayrmgmr0	Vermaeghraj@gmail.com		::1	2025-04-11 15:49:27.682
cm9cyq7ph006yd5abw4guwo2p	vermaeghraj@gmail.com		::1	2025-04-11 15:49:35.237
cm9cyqb7v006zd5ab5xiujcgu	vermaeghraj@gmail.com		::1	2025-04-11 15:49:39.787
cm9cyqbsp0070d5abt0tjt4aj	vermaeghraj@gmail.com		::1	2025-04-11 15:49:40.537
cm9cyqc3d0071d5abxki9nsyh	vermaeghraj@gmail.com		::1	2025-04-11 15:49:40.921
cm9cyqcdi0072d5abtckoo5in	vermaeghraj@gmail.com		::1	2025-04-11 15:49:41.286
cm9cyqcnr0073d5abjanxi23s	vermaeghraj@gmail.com		::1	2025-04-11 15:49:41.656
cm9cyqcyj0074d5abce7ttcr5	vermaeghraj@gmail.com		::1	2025-04-11 15:49:42.043
cm9cyqd8q0075d5ab7dro1u8k	vermaeghraj@gmail.com		::1	2025-04-11 15:49:42.411
cm9cywahk0078d5abqza9shu4	vermaeghraj@gmail.com		::1	2025-04-11 15:54:18.776
cm9d2djmh007cd5abordsxfnr	vermaeghraj@gmail.com		::1	2025-04-11 17:31:42.596
cm9dsh273007sd5abz123lmqy	shreeyansh764@gmail.com		::1	2025-04-12 05:42:16.671
cm9dskkfs007vd5ab2oc7pifb	lavishkatanwer000@gmail.com		::1	2025-04-12 05:45:00.28
cm9dsktmz007wd5abfjiug3wj	lavishkatanwer000@gmail.com		::ffff:127.0.0.1	2025-04-12 05:45:12.203
cm9dsmn0z007xd5abrsyiitto	lavishkatanwer000@gmail.com		::1	2025-04-12 05:46:36.947
cm9dsmv0g007yd5abd0zkpdzi	lavishkatanwer000@gmail.com		::1	2025-04-12 05:46:47.296
cm9dspjuo007zd5ab0jktzf83	LAVISHKATANWER000@GMAIL.COM		::ffff:127.0.0.1	2025-04-12 05:48:52.783
cm9du8lhb0082d5abc55c3nqx	Shreeyansh764@gmail.com		::1	2025-04-12 06:31:40.974
cm9du8pr50083d5aba78dtnv8	Shreeyansh764@gmail.com		::1	2025-04-12 06:31:46.53
cm9du8x6a0084d5abai8ucmlk	Shreeyansh764@gmail.com		::1	2025-04-12 06:31:56.146
cm9du90660085d5abvszb3t8d	Shreeyansh764@gmail.com		::1	2025-04-12 06:32:00.03
cm9du97t00086d5abl3tae3fo	shreeyansh764@gmail.com		::1	2025-04-12 06:32:09.924
cm9dwbmew008ad5abhcko6bqs	priya.patidar.cs@gmail.com		::ffff:127.0.0.1	2025-04-12 07:30:01.396
cm9dwbvbk008bd5abv0ifgrj3	priya.patidar.cs@gmail.com		::ffff:127.0.0.1	2025-04-12 07:30:12.944
cm9ejdd9z008ld5abqua5dxcm	myselfnavneetsingh@gmail.com		::1	2025-04-12 18:15:14.039
cm9fc1n7t009id5abhfnl25yv	myselfnavneetsingh@gmail.com		::1	2025-04-13 07:37:55.889
cm9h7cpoa009jd5abpop52xks	imharishnamdev02@gmail.com		::ffff:127.0.0.1	2025-04-14 15:02:06.559
cm9h7cvdl009kd5abuowwlni6	imharishnamdev02@gmail.com		::ffff:127.0.0.1	2025-04-14 15:02:13.978
cm9h7equu009md5abnx4jit60	imharishnamdev02@gmail.com		::ffff:127.0.0.1	2025-04-14 15:03:41.43
cm9hurtnb009pd5abnsbu5yu9	imharishnamdev02@gmail.com		::ffff:127.0.0.1	2025-04-15 01:57:42.706
cm9i0orfj009sd5abrolpbog2	bt23mme072@students.vnit.ac.in		::ffff:127.0.0.1	2025-04-15 04:43:17.585
cm9ictofu009wd5abh0fg6qvb	atoshighosh81@gmail.com		::ffff:127.0.0.1	2025-04-15 10:23:02.349
cm9inzkjm00bhd5abz4nvcvxt	rahul@iitmandi.ac.in		::1	2025-04-15 15:35:33.016
cm9jmy6dr00bmd5ab4i1qlkk8	pratikintoliya07@gmail.com		::1	2025-04-16 07:54:14.579
cm9jw31bk00bsd5abxmmkcsr3	zyanali056@gmail.com		::ffff:127.0.0.1	2025-04-16 12:09:57.872
cm9jw3cov00btd5abb7hiq22w	zyanali056@gmail.com		::ffff:127.0.0.1	2025-04-16 12:10:12.606
cm9l3tz9j00cgd5abbnilmwea	sarita@iitmandi.ac.in		::1	2025-04-17 08:34:38.388
cm9l6e7pb00cld5abixn1j413	debapriya_20221039@students.iisertirupati.ac.in		::1	2025-04-17 09:46:21.694
cm9lqr58g00ejd5abw65dzmbs	saritaiitmandi@gmail.com		::1	2025-04-17 19:16:17.344
cm9m66exs00end5abicazfkr9	mauryashivam.h@gmail.com		::1	2025-04-18 02:28:04
cm9mbe62g00etd5abxjlc28a8	debapriya_20221039@students.iisertirupati.ac.in		::1	2025-04-18 04:54:03.793
cm9mfdv9f00eud5abh3lwds6c	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-18 06:45:48.271
cm9n0nyfg000014i8cvl3ghvp	zyanali056@gmail.com		::ffff:127.0.0.1	2025-04-18 16:41:30.892
cm9n0o0zr000114i8vmeaj4c1	zyanali056@gmail.com		::ffff:127.0.0.1	2025-04-18 16:41:34.216
cm9n0o49x000214i874s95gdz	zyanali056@gmail.com		::ffff:127.0.0.1	2025-04-18 16:41:38.47
cm9n0ondb000314i8fqjsh0mb	mobiletech056@gmail.com		::ffff:127.0.0.1	2025-04-18 16:42:03.214
cm9n0ou51000414i81uprxzkg	mobiletech056@gmail.com		::ffff:127.0.0.1	2025-04-18 16:42:11.989
cm9n0p5tm000514i8swpz1hc4	zyanali056@gmail.com		::ffff:127.0.0.1	2025-04-18 16:42:27.13
cm9n0p7hm000614i8ze6ji8ms	zyanali056@gmail.com		::ffff:127.0.0.1	2025-04-18 16:42:29.29
cm9n2176m000814i8wu5r0d1k	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-18 17:19:48.366
cm9n21j7x000914i8t7gqyelp	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-18 17:20:03.98
cm9n5mp55000k14i83qr5ex9k	sarita@iitmandi.ac.in		::1	2025-04-18 19:00:30.232
cm9o3f2mw000l14i8w8lbz5un	sarita@iitmandi.ac.in		::1	2025-04-19 10:46:21.402
cm9o508tb0002xgytl97cx1h7	abc@gmail.com		::1	2025-04-19 11:30:48.863
cm9o50bdj0003xgytubfsd3om	abc@gmail.com		::1	2025-04-19 11:30:52.183
cm9o52w6q0007xgyt9nb22ipw	sarita@iitmandi.ac.in		::1	2025-04-19 11:32:52.466
cm9o7d43r000cxgytnpyd12s2	sarita@iitmandi.ac.in		::1	2025-04-19 12:36:48.497
cm9r4l8tc0000cg8ibh6fzs6d	sarita@iitmandi.ac.in		::1	2025-04-21 13:42:27.552
cm9rhpvbu0001cg8ip1xpujz1	dharmendrapal5011@gmail.com		::ffff:127.0.0.1	2025-04-21 19:49:58.336
cm9s0jnjz0006cg8iuiui72us	ishanmsg@gmail.com		::ffff:127.0.0.1	2025-04-22 04:37:01.055
cm9s1rt970007cg8io89z5yql	rishikesh@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-22 05:11:21.29
cm9sgxhfp000gcg8img00kgga	b20013@students.iitmandi.ac.in		::1	2025-04-22 12:15:40.164
cm9sgxkc9000hcg8isfswt9mu	b20013@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-04-22 12:15:43.929
cm9sjw9640000xlwg7ii62tf2	pratikintoliya07@gmail.com		::ffff:127.0.0.1	2025-04-22 13:38:41.644
cm9sk0l3c0002adsa53k9ad61	mobiletech056@gmail.com		::1	2025-04-22 13:42:03.72
cm9sx3tem0005adsajx7pyuvu	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-22 19:48:29.44
cm9sxasiv0006adsack6sfg7g	mobiletech056@gmail.com		::1	2025-04-22 19:53:54.903
cm9sxdqdm0008adsapxnac7y3	mobiletech056@gmail.com		::ffff:127.0.0.1	2025-04-22 19:56:12.105
cm9sxdvr40009adsanujck2bm	mobiletech056@gmail.com		::ffff:127.0.0.1	2025-04-22 19:56:19.073
cm9sxdzan000aadsa7fsvs2bk	mobiletech056@gmail.com		::1	2025-04-22 19:56:23.663
cm9sxe16b000badsal397hb8g	mobiletech056@gmail.com		::1	2025-04-22 19:56:26.1
cm9sxe5xw000cadsaxb5bwodq	mobiletech056@gmail.com		::ffff:127.0.0.1	2025-04-22 19:56:32.276
cm9sxecgd000dadsaijsma68d	mobiletech056@gmail.com		::ffff:127.0.0.1	2025-04-22 19:56:40.718
cm9sxejp5000eadsa2rhd49vp	maitinkishan@gmail.com		::ffff:127.0.0.1	2025-04-22 19:56:50.105
cm9sxerjk000fadsal40gr1e2	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-22 19:57:00.272
cm9to4ns8000gadsa2gjtsbvt	pratikintoliya07@gmail.com		::ffff:127.0.0.1	2025-04-23 08:24:58.437
cma0s4vcm0002s0e73itzk2jw	s23005@students.iitmandi.ac.in		::1	2025-04-28 07:51:29.948
cma0s59k20003s0e7edezpqh0	katiyarmuskan73@gmail.com		::1	2025-04-28 07:51:48.386
cma0s5ao90004s0e7x0xvrjv3	katiyarmuskan73@gmail.com		::1	2025-04-28 07:51:49.833
cma0s5ezt0005s0e7pf3ktfiu	katiyarmuskan73@gmail.com		::1	2025-04-28 07:51:55.433
cma0s5fsm0006s0e7t0q3prwu	katiyarmuskan73@gmail.com		::1	2025-04-28 07:51:56.471
cma40zr5b0009s0e7clzekiw6	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-30 14:22:46.303
cma46zkbh000cs0e7iwtlb5a1	dheeraj@iitmandi.ac.in		::1	2025-04-30 17:10:35.133
cma47dwqy000hs0e7lh92d1q6	dheeraj@iitmandi.ac.in		::ffff:127.0.0.1	2025-04-30 17:21:44.458
cma6k3jo4000ls0e7nf0rlw4y	mt6200892@iitd.ac.in		::1	2025-05-02 08:53:08.308
cma6qhhyw000qs0e72vhyym9k	sarita@iitmandi.ac.in		::1	2025-05-02 11:51:56.953
cma82elne000rs0e7z9dfomdf	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-05-03 10:13:23.331
cma82eopr000ss0e7r0yib6p7	aimodel7303@gmail.com		::1	2025-05-03 10:13:27.327
cma82eqwf000ts0e7y0yogzxg	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-05-03 10:13:30.159
cma82etfg000us0e7h2wlnwwy	aimodel7303@gmail.com		::ffff:127.0.0.1	2025-05-03 10:13:33.437
cma85dhou000ws0e7aedbnxvg	pratikintoliya07@gmail.com		::ffff:127.0.0.1	2025-05-03 11:36:30.398
cma9hjag70012s0e77c93hsaf	UJJWALBUILDS.SPAM@GMAIL.COM		::ffff:127.0.0.1	2025-05-04 10:04:42.535
cma9hjq9x0013s0e7vbqx0k4d	ujjwalbuilds.spam@gmail.com		::ffff:127.0.0.1	2025-05-04 10:05:03.044
cma9hntln0016s0e7a3sux058	jibivev747@bocapies.com		::1	2025-05-04 10:08:13.979
cma9v9g92001ms0e7cky6plut	b23211@students.iitmandi.ac.in		::1	2025-05-04 16:28:58.118
cmadrl1o6001ss0e7twiicou0	sarita@iitmandi.ac.in		::1	2025-05-07 09:57:05.316
cmady25po001ts0e7d7q9xl2e	ddns.chandrasekhar@gmail.com		::1	2025-05-07 12:58:21.385
cmadyc1co001ys0e758745d76	2021imsst008@curaj.ac.in		::ffff:127.0.0.1	2025-05-07 13:06:02.325
cmae6srbw002ks0e7x7uz8bcs	lalitk@gmail.com		::1	2025-05-07 17:02:59.405
cmae8333g002ts0e7429lscfh	lalitk@gmail.com		::1	2025-05-07 17:39:00.84
cmaew6atz002zs0e7qo7fru4x	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-05-08 04:53:21.609
cmaew6e9w0030s0e79imqr94i	sarita@iitmandi.ac.in		::ffff:127.0.0.1	2025-05-08 04:53:26.085
cmaex8hwt0031s0e7jliiqm50	muslim@iitmandi.ac.in		::1	2025-05-08 05:23:03.706
cmaex8js60032s0e7j8jcctjo	muslim@iitmandi.ac.in		::ffff:127.0.0.1	2025-05-08 05:23:06.15
cmaex90kb0033s0e7g5ia8ds7	muslim@iitmandi.ac.in		::1	2025-05-08 05:23:27.899
cmaex9h0b0034s0e7rgvyrx7o	muslim@iitmandi.ac.in		::1	2025-05-08 05:23:49.21
cmaexbt6z0036s0e7ngajhcwy	muslim@iitmandi.ac.in		::1	2025-05-08 05:25:38.315
cmaexc7du0037s0e7gij4hcqx	muslim@iitmandi.ac.in		::1	2025-05-08 05:25:56.706
cmaf2d2ed003vs0e7t9ngrz1w	s23006@students.iitmandi.ac.in		::ffff:127.0.0.1	2025-05-08 07:46:34.963
cmaf2fouz0042s0e7qnv7i4cf	katiyarmuskan73@gmail.com		::1	2025-05-08 07:48:37.404
cmafmcn6t0046s0e753bzkhij	vishwajeet@iitrpr.ac.in		::ffff:127.0.0.1	2025-05-08 17:06:07.589
cmageir7w0047s0e7gv7iholz	ARYANDRACHOUHAN@GMAIL.COM		::ffff:127.0.0.1	2025-05-09 06:14:41.964
cmai3vwb8004cs0e717b37do5	2021imsst008@curaj.ac.in		::1	2025-05-10 10:52:31.659
cmaidskpl004fs0e7xvv0haz9	s24127@students.iitmandi.ac.in		::1	2025-05-10 15:29:52.857
cmaikpm2p004gs0e75cvpksdg	rajeev@iitmadi.ac.in		::1	2025-05-10 18:43:31.918
cmajdsk96004js0e7mmgstdu9	imharishnamdev02@gmail.com		::ffff:127.0.0.1	2025-05-11 08:17:38.42
\.


--
-- Data for Name: UserBlock; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."UserBlock" (id, "blockerUserId", "blockedUserId", "createdAt") FROM stdin;
\.


--
-- Data for Name: Vote; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."Vote" (id, "discussionId", "userId", "userType", "voteType") FROM stdin;
cma9i3bpx001es0e7xmt8rc56	cma9i203r0017s0e75e0g57kp	cma9hnayg0015s0e7tb7rsxzz	BUSINESS	UPVOTE
\.


--
-- Data for Name: Webinar; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public."Webinar" (id, title, topic, place, date, status, "professorId", "maxAttendees", duration, "isOnline", "meetingLink", "createdAt", "updatedAt", "superAdminId", "webinarImage", "webinarDocument", address) FROM stdin;
cm8g5fr78000h86v8tlwi9090	Climate Change	Global temperatures are rising, with the planet experiencing a warming trend driven by increased greenhouse gas emissions, leading to shifts in weather patterns and more frequent extreme weather events.  Here's a more detailed look at current climate trends: Global Temperature Rise: Overall Warming: The Earth's average surface temperature has been steadily increasing since the late 19th century.	online	2025-03-20 09:40:00	APPROVED	cm8g567pv000d86v8l7assu9z	10	30	t		2025-03-19 16:41:00.788	2025-03-19 16:41:00.788	\N			null
cm99oks3y00akqkvp630pcjk4	climate change	Data analysis for any real-time application.	online	2025-04-09 14:16:00	COMPLETED	cm7bnt2gb000cci0ufm0bc3ji	67	56	t	https://meet.google.com/tib-jogj-fxo	2025-04-09 08:42:07.054	2025-04-09 08:43:16.66	\N			null
\.


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
23add82d-14ab-41b5-aa93-2ab01a69d157	d5ee62f9385c0e7f7e845838ba889a6a90d61b05e7c803ec2a4f27f877a84a70	2024-11-24 04:45:31.042356+05:30	20241118131156_email_model_changed	\N	\N	2024-11-24 04:45:31.039652+05:30	1
160b0c91-7a46-4896-9cc1-2992dd964757	d4e46abd2e6d32c6422a7f7050826d5339aeacbbd7af371f0fd26053560f44f2	2024-11-24 04:45:30.767819+05:30	20241005205909_init	\N	\N	2024-11-24 04:45:30.742451+05:30	1
2e2eab8e-e0b9-4f95-ba2e-2c2a784d2517	2e200cf91cdfce1042d05ae4f5f417afacab3038dca663b634adfa3b5501cc80	2024-11-24 04:45:30.933503+05:30	20241013192506_updated_blog_schema	\N	\N	2024-11-24 04:45:30.928868+05:30	1
29b1f4dd-a78b-48d8-a320-aa8e2ace6f32	759a134f97710f99f872529dd0866d5f43161c489a1f280a3420c9072e5d227b	2024-11-24 04:45:30.786144+05:30	20241005211455_init	\N	\N	2024-11-24 04:45:30.768365+05:30	1
efe6b408-8a34-4c07-b7b4-a5a84765b663	6291627aabe094be1f22cf869a2422938b4cc5fad5900f674eae405ac3726a1a	2024-11-24 04:45:30.820163+05:30	20241009124413_dicussions	\N	\N	2024-11-24 04:45:30.78673+05:30	1
1d874264-10dc-4999-a256-a4b6b1e4d5d2	98b6015b59eafed5c33a08a4cd5a9eee9217cd3a3209f09a2d10326b8f89509b	2024-11-24 04:45:30.988184+05:30	20241028124230_updated_webinar_schema	\N	\N	2024-11-24 04:45:30.986306+05:30	1
0d199dd9-9565-4c1f-90da-d8f3ad03bbd4	e371a6a46cf81cdf62f29b92aa0876ffea4d8d23b91847004946a5a9fac93892	2024-11-24 04:45:30.841342+05:30	20241009182357_super_admin	\N	\N	2024-11-24 04:45:30.820787+05:30	1
b99f0549-5995-419f-a466-d213609da01a	a22100c6a589c130c7313ceaeaf6899607f6ac62e725c8e0d2c560488a97eb06	2024-11-24 04:45:30.937288+05:30	20241018190803_added_images_in_blogs_and_webinars_page	\N	\N	2024-11-24 04:45:30.934292+05:30	1
07975974-f0e9-41db-8517-c5d69481e524	8d8dd21646c947e310d34f7ca786528c5a4d7f2bb4191f85e854cb73ccfdcdb5	2024-11-24 04:45:30.844823+05:30	20241010092019_added_password_field	\N	\N	2024-11-24 04:45:30.841963+05:30	1
2b913aaf-2273-44d2-8f00-5162abef9a2b	f3822d9486bf936202397d7d4a848d2392f0835aeefde0d09f3a4e7ed565cedd	2024-11-24 04:45:30.867454+05:30	20241010105427_fixing_schema	\N	\N	2024-11-24 04:45:30.845568+05:30	1
bdfcd5a3-a4d5-4c3a-a9bd-24416448723a	9aaa58795145e369039a0d707fd5e5c363c5dfca64da9dc09b4c0eab8eb31133	2024-11-24 04:45:30.880333+05:30	20241010105746_super_admin_fields_added	\N	\N	2024-11-24 04:45:30.868253+05:30	1
8e27d65e-9429-4244-91c1-4bda8118c4bd	d32fd9184f06824f600e9185abfbece38b78652884bc47532fbae4b05c0a52a0	2024-11-24 04:45:30.94857+05:30	20241020205810_added_notifications_table	\N	\N	2024-11-24 04:45:30.937968+05:30	1
21eaee8f-e40d-477f-a4fe-c28c54f21983	8daad1c9bbc4543d0ea59d6f401ac5c31477e5d6381e837f39293be9d9bd8c4f	2024-11-24 04:45:30.883857+05:30	20241010175903_profile_img_business_added	\N	\N	2024-11-24 04:45:30.881206+05:30	1
ca458bd4-b350-4672-83f1-c86da5418d11	567eb6fb594ddcc10ef8a1c0b66091c517d7d0a9fb9bb2a7c1fc221af9cf5abe	2024-11-24 04:45:30.892805+05:30	20241011171725_added_dislike_model_added	\N	\N	2024-11-24 04:45:30.884447+05:30	1
3e26d449-df2b-4739-9ffc-57881629fb49	d0b2870103af0e3dc2514a3cf48190be0071c022e186ef9903f02315437b9366	2024-11-24 04:45:30.896719+05:30	20241012081320_project_model_changed	\N	\N	2024-11-24 04:45:30.893783+05:30	1
a1821d85-f5d8-4ef5-9f4c-1abc94716f84	27dc581cd3101e52ba7cc34bef972e05a8a9def376f909db429286d1a8c081c4	2024-11-24 04:45:30.956472+05:30	20241021094640_faq	\N	\N	2024-11-24 04:45:30.949404+05:30	1
f0729a1d-705d-4461-9f02-7e9519c9ef15	307957d56b2605dee2b75e7490b81d67ca85dd629383e8a3369b6c9a45304a70	2024-11-24 04:45:30.905663+05:30	20241012100040_votes_structure_changed	\N	\N	2024-11-24 04:45:30.897287+05:30	1
74d3608f-8ea8-4de1-92b9-142effc00486	034b9541104c98d203bc8f91e0f6bb95265d7c5553d9a2cd11e8d306b4207f4e	2024-11-24 04:45:30.911786+05:30	20241012221946_contact_form	\N	\N	2024-11-24 04:45:30.906417+05:30	1
13e7286a-9296-484d-ae61-92e8f797044e	3dc43341333582b5f1377a22a377cba07d1908d067368f3eabd57d486d059b51	2024-11-24 04:45:30.990529+05:30	20241028135614_updated_notification_type_schema	\N	\N	2024-11-24 04:45:30.988776+05:30	1
fbbf4a0e-3527-4db4-a29b-4d85fa6b7b0a	b1c0b1a3aed42c9ad89bfa54fb59a802b23124deeb49a57cb2a4e8d28814f95f	2024-11-24 04:45:30.927713+05:30	20241013012626_added_applied_prof_stud_data	\N	\N	2024-11-24 04:45:30.912442+05:30	1
7b89d39f-f15e-4a47-a931-5db1f3ec806a	5d6197f08a1ba231d6176303c60f2dfa694d0af900ab1ad98c101c181d9828c2	2024-11-24 04:45:30.969989+05:30	20241027150822_updated_professors_table	\N	\N	2024-11-24 04:45:30.957073+05:30	1
f79ae685-da01-4ab5-9f72-e1c8802ca96f	8894f8533be383e2a3ab47537890cc29b8470fc34183039988e3d70fd924d8cf	2024-11-24 04:45:30.980168+05:30	20241028062244_updated_schema_for_notifications	\N	\N	2024-11-24 04:45:30.970691+05:30	1
ff5f94e9-0f8a-46e9-a80f-7fd17a11ec2f	7fe2bb91eb4dde7b9490924e1d153e9749abb113e832b5f7275b6c6fa7219e1a	2024-12-05 21:20:29.884846+05:30	20241205094229_notification_link_added	\N	\N	2024-12-05 21:20:29.880463+05:30	1
3b77934f-a0d4-4b6e-8d57-9d304afdfb69	da52cc7cc98f34d715cec8476f9044107e4188a8129ac269d9f3c2c536f52c59	2024-11-24 04:45:30.983143+05:30	20241028065256_updated_patent_schema	\N	\N	2024-11-24 04:45:30.980713+05:30	1
68ad3fd6-4d1e-45e5-9284-62dafd03dde3	9343d113690c12898721cb9eae694bc5bf4703a66bcdadfc052e7a27bae26970	2024-11-24 04:45:30.993551+05:30	20241106142432_bio_professor_schema	\N	\N	2024-11-24 04:45:30.991223+05:30	1
a158c8ab-5d20-46ca-96b0-3798de7dcd3d	ccd368f77c6e1c6898b6daa5d3ec3ee5d79ca98de7193ec1179c9a7268083a3e	2024-11-24 04:45:30.985798+05:30	20241028120324_updated_pojects_schema	\N	\N	2024-11-24 04:45:30.983713+05:30	1
fbef7dc4-ed00-4825-97f0-ae0ddca85369	1dc9bbd4beab0ebb9b373bb7cf9771f2cc7de811a07e108212b71f521b8e7d4b	2024-11-24 04:45:31.045911+05:30	20241119150821_added_saved_id_card_in_schema	\N	\N	2024-11-24 04:45:31.04314+05:30	1
138618f1-056e-4ae9-8af1-0478f7c08e8e	9e3960568f7ca0db72dab355df8d453c08e1747ae3d2040bec13bf7149a1f39a	2024-11-24 04:45:31.002922+05:30	20241106150206_email_schema	\N	\N	2024-11-24 04:45:30.994225+05:30	1
27e17899-9155-4852-9e55-71932b892df9	6d9d20739c3e6f99b8afef52dd4dc5367dee69c6442d04b3854c909941bde805	2024-11-24 04:45:31.039026+05:30	20241109065808_project_model_change	\N	\N	2024-11-24 04:45:31.004327+05:30	1
2f18ac74-6e5f-442d-872d-f3e812d1f555	298979d1ddd37ea1001256e7c4d16f6fd825a00162a09d3c09d2a48738cac68c	2024-11-24 04:45:31.060166+05:30	20241123205651_added_selected_id_fieldin_project_table	\N	\N	2024-11-24 04:45:31.05815+05:30	1
42b6566d-bfbc-4ceb-9aa3-1b2ebb269938	17f2104e7ba3f20d3b7fe5d2c2060828827f05e82b2fb7af7a5c5561903e8f51	2024-11-24 04:45:31.048883+05:30	20241123071846_project_topic_is_optional	\N	\N	2024-11-24 04:45:31.046727+05:30	1
75f475ef-fcdf-487b-a458-de295c16e9aa	27ffc502f1fdfaec63a31014c0e5596c19e94650f4a1fa194b8c0fb60ae017c5	2024-11-24 04:45:31.057426+05:30	20241123202858_added_selected_id_fieldin_project_table	\N	\N	2024-11-24 04:45:31.049747+05:30	1
aa284e68-6401-4648-a150-e0e4c8c22d4a	9e0053d28c954d1c9d26ce23c5df2423af35b0ea9775f8bfd942f7020126ba4d	2024-12-04 22:11:24.346039+05:30	20241204162232_ip_model	\N	\N	2024-12-04 22:11:24.328178+05:30	1
a55c47df-882f-492a-b597-e9fc25a6f894	c36ac04340fbf1edd9c7982b0b7ed8ca21cb37804db049ee4892c6295c431934	2025-02-19 00:38:30.848569+05:30	20250202221741_add_project_durations_relation	\N	\N	2025-02-19 00:38:30.826098+05:30	1
5a8b03e6-f691-48fb-b3e7-d1e40ed5080c	bf667ad0a7b5cdf5d1a7bb858a776b21c3d8ccddf2211390279c9bc591079af8	2024-12-31 21:36:49.173907+05:30	20241227151139_chat_feature	\N	\N	2024-12-31 21:36:49.141634+05:30	1
6a2c733c-3d78-463c-8483-01b597b9ae93	5329fd319fa49d588e076fd6d8f18c8258a0c535881a32746b99a1b5c86fd81f	2025-02-19 00:38:30.853421+05:30	20250204080002_added_proposal_for_field_in_project	\N	\N	2025-02-19 00:38:30.849431+05:30	1
4e3e55de-9e05-4120-86c8-346fd641c667	65c38b4a733b85220a83abdb2e3de0da6158f10ab709032c18ba889fbf07539a	2025-02-19 00:38:30.864559+05:30	20250204123115_added_skills	\N	\N	2025-02-19 00:38:30.854325+05:30	1
49dcac5e-4d63-412b-9a8a-c9460be3d81b	a6dffabc287043d3a27cbbdcf218146842b474b67e4730628a8693b962146a08	2025-02-19 00:38:30.869622+05:30	20250205132032_brochure_removed	\N	\N	2025-02-19 00:38:30.865607+05:30	1
9f6454e6-f98e-4276-9cd7-86a005036e13	afeb15f892a222b27501e215dda7b11142aac6197f0a243606cb08a1aa1db6ae	2025-02-19 00:38:30.880707+05:30	20250208115114_application_status	\N	\N	2025-02-19 00:38:30.87047+05:30	1
576c807e-49d9-49d0-aa0e-0bf8af21d0e9	6c473e0cd2f1d1e3c493945b1bfce920b78b487353dda0378865b0870af3afa7	2025-02-19 00:38:30.89904+05:30	20250210172534_add_user_blocks	\N	\N	2025-02-19 00:38:30.881484+05:30	1
f0a62b5a-3688-43f8-b911-7e6d273f7803	2a5868d621ac650cf38dfacb1732d90e415df085b17ee6024ab852929b7750b0	2025-02-19 00:38:30.903904+05:30	20250212114702_resume_uploader_added	\N	\N	2025-02-19 00:38:30.899942+05:30	1
dddbbe90-f773-4260-ac13-9316f4854ba9	f6d5c8c228be7a922c7d76bafb54f19488ece49765ae112d0ba0e03e5d929c85	2025-03-19 01:13:59.066488+05:30	20250310144954_webinar_address	\N	\N	2025-03-19 01:13:59.059884+05:30	1
d2756ae4-5299-40bd-83e8-1ce689a8461b	ddbe9f95742b806bf77832801f3f5363538cd345dfaa37d48670bdca486d9563	2025-03-19 01:13:59.07832+05:30	20250311201134_added_business_to_usertype	\N	\N	2025-03-19 01:13:59.067678+05:30	1
\.


--
-- Data for Name: faqs; Type: TABLE DATA; Schema: public; Owner: sa
--

COPY public.faqs (id, question, answer, "createdAt", "updatedAt") FROM stdin;
cm4gzuwkg009c6ykluaeugs0h	6. What is the process for applying to a project?	Students: Apply for projects, internships, or PhD positions when relevant opportunities are posted by faculty or industry professionals. Notifications are sent directly to you and linked to the corresponding Project page for easy access.  Professors/Researchers: When an industry posts a project, you can apply directly through the online form available in the Projects section. Additionally, connect with industry partners to collaborate on innovative solutions, particularly if you hold a patent or are seeking technological advancements to support your research.	2024-12-09 12:13:46.7	2024-12-09 12:13:46.7
cm4h02kru009d6yklu7w08g4x	5.\tHow can I search topics or expert?	To search for topics or experts on Probe STEM, start by creating your profile. If youÔÇÖre looking for a Professor, Industry expert, or Student, navigate to the Home Page, select the respective category, and use the built-in search engine within the profile section.  HereÔÇÖs a polished version of your text:  To delve into specific topics, visit the Discussion Forum and utilize the search feature to locate relevant conversations. This enables you to connect with experts and engage with content aligned with your academic and research goals.	2024-12-09 12:19:44.668	2024-12-09 12:19:44.668
cm4h08hdo009e6yklr4o5s05m	4.\tIs there any cost to use Probe STEM?	 Probe STEM is completely free to use.	2024-12-09 12:24:20.22	2024-12-09 12:24:20.22
cm4h11dii009f6yklry74wimg	3.\tHow to use Probe STEM?	      Probe STEM provides these essential features designed to enhance collaborations:  1.\tDiscussion forum: This feature is designed for students at all levels. It promotes in-depth discussions and Q&A sessions on a wide range of topics, including academic subjects, examination preparation, research areas, and career pathways, fostering a rich exchange of knowledge and ideas. 2.\tGlobal Research Showcase: Probe STEM offers researchers a global platform to present their work, with the ability to continuously update and refine their contributions, ensuring their research remains pertinent in the dynamic academic environment, and reach to the relevant industry. 3.\tIndustry Collaborations: This feature links students and faculty with industry partners, offering a platform to identify collaborative research opportunities, technology transfer initiatives, and industrial solutions relevant to your research. ItÔÇÖs designed to foster productive partnerships that translate academic insights into impactful, real-world applications.	2024-12-09 12:46:48.215	2024-12-09 12:46:48.215
cm4h13ugw009g6yklxjyap2ok	2.\tWho can join Probe STEM?	      Probe STEM is open to a wide range of participants, including: 1.\tStudents: Undergraduate, graduate and postgraduate students in STEM fields who wish to participate in research projects, gain mentorship, and build professional networks. 2.\tAcademia: Researchers, educators and academicians working in STEM fields who are interested in collaborative research and knowledge sharing. 3.\tIndustry: Experts working in research industries who are interested in collaborate with academic experts and students for technological solutions.	2024-12-09 12:48:43.52	2024-12-09 12:48:43.52
cm4h15esx009h6ykl3xjf9c2v	1.\tWhat is Probe STEM	Probe STEM is an online research platform designed to facilitate and enhance collaborative efforts across a diverse array of disciplines in Science, Technology, Engineering, and Mathematics (STEM). The platform provides tools and resources that enable researchers, educators, and professionals to connect, share knowledge, and work together on projects, fostering innovation and interdisciplinary collaboration.	2024-12-09 12:49:56.53	2024-12-09 12:49:56.53
\.


--
-- Name: Publisher_id_seq; Type: SEQUENCE SET; Schema: public; Owner: sa
--

SELECT pg_catalog.setval('public."Publisher_id_seq"', 1, false);


--
-- Name: Achievement Achievement_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Achievement"
    ADD CONSTRAINT "Achievement_pkey" PRIMARY KEY (id);


--
-- Name: Answer Answer_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Answer"
    ADD CONSTRAINT "Answer_pkey" PRIMARY KEY (id);


--
-- Name: BlogLike BlogLike_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."BlogLike"
    ADD CONSTRAINT "BlogLike_pkey" PRIMARY KEY (id);


--
-- Name: Blog Blog_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Blog"
    ADD CONSTRAINT "Blog_pkey" PRIMARY KEY (id);


--
-- Name: BusinessApplication BusinessApplication_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."BusinessApplication"
    ADD CONSTRAINT "BusinessApplication_pkey" PRIMARY KEY (id);


--
-- Name: Business Business_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Business"
    ADD CONSTRAINT "Business_pkey" PRIMARY KEY (id);


--
-- Name: ChatRoom ChatRoom_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."ChatRoom"
    ADD CONSTRAINT "ChatRoom_pkey" PRIMARY KEY (id);


--
-- Name: Comment Comment_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Comment"
    ADD CONSTRAINT "Comment_pkey" PRIMARY KEY (id);


--
-- Name: Contact Contact_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Contact"
    ADD CONSTRAINT "Contact_pkey" PRIMARY KEY (id);


--
-- Name: Discussion Discussion_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Discussion"
    ADD CONSTRAINT "Discussion_pkey" PRIMARY KEY (id);


--
-- Name: Duration Duration_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Duration"
    ADD CONSTRAINT "Duration_pkey" PRIMARY KEY (id);


--
-- Name: Education Education_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Education"
    ADD CONSTRAINT "Education_pkey" PRIMARY KEY (id);


--
-- Name: EmailVerification EmailVerification_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."EmailVerification"
    ADD CONSTRAINT "EmailVerification_pkey" PRIMARY KEY (id);


--
-- Name: Message Message_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Message"
    ADD CONSTRAINT "Message_pkey" PRIMARY KEY (id);


--
-- Name: Notification Notification_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Notification"
    ADD CONSTRAINT "Notification_pkey" PRIMARY KEY (id);


--
-- Name: Patent Patent_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Patent"
    ADD CONSTRAINT "Patent_pkey" PRIMARY KEY (id);


--
-- Name: Position Position_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Position"
    ADD CONSTRAINT "Position_pkey" PRIMARY KEY (id);


--
-- Name: ProfessorApplication ProfessorApplication_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."ProfessorApplication"
    ADD CONSTRAINT "ProfessorApplication_pkey" PRIMARY KEY (id);


--
-- Name: ProfessorTag ProfessorTag_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."ProfessorTag"
    ADD CONSTRAINT "ProfessorTag_pkey" PRIMARY KEY (id);


--
-- Name: Professor Professor_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Professor"
    ADD CONSTRAINT "Professor_pkey" PRIMARY KEY (id);


--
-- Name: Project Project_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Project"
    ADD CONSTRAINT "Project_pkey" PRIMARY KEY (id);


--
-- Name: Publisher Publisher_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Publisher"
    ADD CONSTRAINT "Publisher_pkey" PRIMARY KEY (id);


--
-- Name: ResearchHighlight ResearchHighlight_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."ResearchHighlight"
    ADD CONSTRAINT "ResearchHighlight_pkey" PRIMARY KEY (id);


--
-- Name: ResearchInterest ResearchInterest_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."ResearchInterest"
    ADD CONSTRAINT "ResearchInterest_pkey" PRIMARY KEY (id);


--
-- Name: StudentApplication StudentApplication_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."StudentApplication"
    ADD CONSTRAINT "StudentApplication_pkey" PRIMARY KEY (id);


--
-- Name: Student Student_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Student"
    ADD CONSTRAINT "Student_pkey" PRIMARY KEY (id);


--
-- Name: SuperAdmin SuperAdmin_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."SuperAdmin"
    ADD CONSTRAINT "SuperAdmin_pkey" PRIMARY KEY (id);


--
-- Name: UserAccess UserAccess_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."UserAccess"
    ADD CONSTRAINT "UserAccess_pkey" PRIMARY KEY (id);


--
-- Name: UserBlock UserBlock_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."UserBlock"
    ADD CONSTRAINT "UserBlock_pkey" PRIMARY KEY (id);


--
-- Name: Vote Vote_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Vote"
    ADD CONSTRAINT "Vote_pkey" PRIMARY KEY (id);


--
-- Name: Webinar Webinar_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Webinar"
    ADD CONSTRAINT "Webinar_pkey" PRIMARY KEY (id);


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: faqs faqs_pkey; Type: CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public.faqs
    ADD CONSTRAINT faqs_pkey PRIMARY KEY (id);


--
-- Name: BlogLike_blogId_userId_key; Type: INDEX; Schema: public; Owner: sa
--

CREATE UNIQUE INDEX "BlogLike_blogId_userId_key" ON public."BlogLike" USING btree ("blogId", "userId");


--
-- Name: BusinessApplication_projectId_businessId_key; Type: INDEX; Schema: public; Owner: sa
--

CREATE UNIQUE INDEX "BusinessApplication_projectId_businessId_key" ON public."BusinessApplication" USING btree ("projectId", "businessId");


--
-- Name: Business_email_key; Type: INDEX; Schema: public; Owner: sa
--

CREATE UNIQUE INDEX "Business_email_key" ON public."Business" USING btree (email);


--
-- Name: ChatRoom_userOneId_userTwoId_key; Type: INDEX; Schema: public; Owner: sa
--

CREATE UNIQUE INDEX "ChatRoom_userOneId_userTwoId_key" ON public."ChatRoom" USING btree ("userOneId", "userTwoId");


--
-- Name: EmailVerification_email_key; Type: INDEX; Schema: public; Owner: sa
--

CREATE UNIQUE INDEX "EmailVerification_email_key" ON public."EmailVerification" USING btree (email);


--
-- Name: ProfessorApplication_projectId_professorId_key; Type: INDEX; Schema: public; Owner: sa
--

CREATE UNIQUE INDEX "ProfessorApplication_projectId_professorId_key" ON public."ProfessorApplication" USING btree ("projectId", "professorId");


--
-- Name: ProfessorTag_professorId_category_subcategory_key; Type: INDEX; Schema: public; Owner: sa
--

CREATE UNIQUE INDEX "ProfessorTag_professorId_category_subcategory_key" ON public."ProfessorTag" USING btree ("professorId", category, subcategory);


--
-- Name: Professor_email_key; Type: INDEX; Schema: public; Owner: sa
--

CREATE UNIQUE INDEX "Professor_email_key" ON public."Professor" USING btree (email);


--
-- Name: Publisher_email_key; Type: INDEX; Schema: public; Owner: sa
--

CREATE UNIQUE INDEX "Publisher_email_key" ON public."Publisher" USING btree (email);


--
-- Name: StudentApplication_projectId_studentId_key; Type: INDEX; Schema: public; Owner: sa
--

CREATE UNIQUE INDEX "StudentApplication_projectId_studentId_key" ON public."StudentApplication" USING btree ("projectId", "studentId");


--
-- Name: Student_email_key; Type: INDEX; Schema: public; Owner: sa
--

CREATE UNIQUE INDEX "Student_email_key" ON public."Student" USING btree (email);


--
-- Name: SuperAdmin_email_key; Type: INDEX; Schema: public; Owner: sa
--

CREATE UNIQUE INDEX "SuperAdmin_email_key" ON public."SuperAdmin" USING btree (email);


--
-- Name: UserBlock_blockedUserId_idx; Type: INDEX; Schema: public; Owner: sa
--

CREATE INDEX "UserBlock_blockedUserId_idx" ON public."UserBlock" USING btree ("blockedUserId");


--
-- Name: UserBlock_blockerUserId_blockedUserId_key; Type: INDEX; Schema: public; Owner: sa
--

CREATE UNIQUE INDEX "UserBlock_blockerUserId_blockedUserId_key" ON public."UserBlock" USING btree ("blockerUserId", "blockedUserId");


--
-- Name: UserBlock_blockerUserId_idx; Type: INDEX; Schema: public; Owner: sa
--

CREATE INDEX "UserBlock_blockerUserId_idx" ON public."UserBlock" USING btree ("blockerUserId");


--
-- Name: Vote_discussionId_userId_userType_key; Type: INDEX; Schema: public; Owner: sa
--

CREATE UNIQUE INDEX "Vote_discussionId_userId_userType_key" ON public."Vote" USING btree ("discussionId", "userId", "userType");


--
-- Name: Achievement Achievement_professorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Achievement"
    ADD CONSTRAINT "Achievement_professorId_fkey" FOREIGN KEY ("professorId") REFERENCES public."Professor"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Achievement Achievement_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Achievement"
    ADD CONSTRAINT "Achievement_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."Student"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Answer Answer_businessId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Answer"
    ADD CONSTRAINT "Answer_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES public."Business"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Answer Answer_discussionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Answer"
    ADD CONSTRAINT "Answer_discussionId_fkey" FOREIGN KEY ("discussionId") REFERENCES public."Discussion"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Answer Answer_professorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Answer"
    ADD CONSTRAINT "Answer_professorId_fkey" FOREIGN KEY ("professorId") REFERENCES public."Professor"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: BlogLike BlogLike_blogId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."BlogLike"
    ADD CONSTRAINT "BlogLike_blogId_fkey" FOREIGN KEY ("blogId") REFERENCES public."Blog"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Blog Blog_businessId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Blog"
    ADD CONSTRAINT "Blog_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES public."Business"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Blog Blog_professorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Blog"
    ADD CONSTRAINT "Blog_professorId_fkey" FOREIGN KEY ("professorId") REFERENCES public."Professor"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Blog Blog_superAdminId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Blog"
    ADD CONSTRAINT "Blog_superAdminId_fkey" FOREIGN KEY ("superAdminId") REFERENCES public."SuperAdmin"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: BusinessApplication BusinessApplication_projectId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."BusinessApplication"
    ADD CONSTRAINT "BusinessApplication_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES public."Project"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Business Business_superAdminId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Business"
    ADD CONSTRAINT "Business_superAdminId_fkey" FOREIGN KEY ("superAdminId") REFERENCES public."SuperAdmin"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Comment Comment_blogId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Comment"
    ADD CONSTRAINT "Comment_blogId_fkey" FOREIGN KEY ("blogId") REFERENCES public."Blog"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Comment Comment_businessId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Comment"
    ADD CONSTRAINT "Comment_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES public."Business"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Comment Comment_professorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Comment"
    ADD CONSTRAINT "Comment_professorId_fkey" FOREIGN KEY ("professorId") REFERENCES public."Professor"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Comment Comment_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Comment"
    ADD CONSTRAINT "Comment_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."Student"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Discussion Discussion_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Discussion"
    ADD CONSTRAINT "Discussion_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."Student"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Discussion Discussion_superAdminId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Discussion"
    ADD CONSTRAINT "Discussion_superAdminId_fkey" FOREIGN KEY ("superAdminId") REFERENCES public."SuperAdmin"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Education Education_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Education"
    ADD CONSTRAINT "Education_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."Student"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Message Message_chatRoomId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Message"
    ADD CONSTRAINT "Message_chatRoomId_fkey" FOREIGN KEY ("chatRoomId") REFERENCES public."ChatRoom"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Notification Notification_blogId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Notification"
    ADD CONSTRAINT "Notification_blogId_fkey" FOREIGN KEY ("blogId") REFERENCES public."Blog"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Notification Notification_businessId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Notification"
    ADD CONSTRAINT "Notification_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES public."Business"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Notification Notification_discussionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Notification"
    ADD CONSTRAINT "Notification_discussionId_fkey" FOREIGN KEY ("discussionId") REFERENCES public."Discussion"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Notification Notification_patentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Notification"
    ADD CONSTRAINT "Notification_patentId_fkey" FOREIGN KEY ("patentId") REFERENCES public."Patent"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Notification Notification_professorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Notification"
    ADD CONSTRAINT "Notification_professorId_fkey" FOREIGN KEY ("professorId") REFERENCES public."Professor"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Notification Notification_professorTagId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Notification"
    ADD CONSTRAINT "Notification_professorTagId_fkey" FOREIGN KEY ("professorTagId") REFERENCES public."ProfessorTag"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Notification Notification_projectId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Notification"
    ADD CONSTRAINT "Notification_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES public."Project"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Notification Notification_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Notification"
    ADD CONSTRAINT "Notification_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."Student"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Notification Notification_webinarId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Notification"
    ADD CONSTRAINT "Notification_webinarId_fkey" FOREIGN KEY ("webinarId") REFERENCES public."Webinar"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Patent Patent_professorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Patent"
    ADD CONSTRAINT "Patent_professorId_fkey" FOREIGN KEY ("professorId") REFERENCES public."Professor"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Position Position_professorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Position"
    ADD CONSTRAINT "Position_professorId_fkey" FOREIGN KEY ("professorId") REFERENCES public."Professor"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ProfessorApplication ProfessorApplication_projectId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."ProfessorApplication"
    ADD CONSTRAINT "ProfessorApplication_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES public."Project"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ProfessorTag ProfessorTag_professorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."ProfessorTag"
    ADD CONSTRAINT "ProfessorTag_professorId_fkey" FOREIGN KEY ("professorId") REFERENCES public."Professor"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Professor Professor_superAdminId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Professor"
    ADD CONSTRAINT "Professor_superAdminId_fkey" FOREIGN KEY ("superAdminId") REFERENCES public."SuperAdmin"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Project Project_businessId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Project"
    ADD CONSTRAINT "Project_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES public."Business"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Project Project_professorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Project"
    ADD CONSTRAINT "Project_professorId_fkey" FOREIGN KEY ("professorId") REFERENCES public."Professor"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Project Project_studentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Project"
    ADD CONSTRAINT "Project_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES public."Student"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Project Project_superAdminId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Project"
    ADD CONSTRAINT "Project_superAdminId_fkey" FOREIGN KEY ("superAdminId") REFERENCES public."SuperAdmin"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: ResearchInterest ResearchInterest_professorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."ResearchInterest"
    ADD CONSTRAINT "ResearchInterest_professorId_fkey" FOREIGN KEY ("professorId") REFERENCES public."Professor"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: StudentApplication StudentApplication_projectId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."StudentApplication"
    ADD CONSTRAINT "StudentApplication_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES public."Project"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Student Student_superAdminId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Student"
    ADD CONSTRAINT "Student_superAdminId_fkey" FOREIGN KEY ("superAdminId") REFERENCES public."SuperAdmin"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Vote Vote_discussionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Vote"
    ADD CONSTRAINT "Vote_discussionId_fkey" FOREIGN KEY ("discussionId") REFERENCES public."Discussion"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Webinar Webinar_professorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Webinar"
    ADD CONSTRAINT "Webinar_professorId_fkey" FOREIGN KEY ("professorId") REFERENCES public."Professor"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Webinar Webinar_superAdminId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sa
--

ALTER TABLE ONLY public."Webinar"
    ADD CONSTRAINT "Webinar_superAdminId_fkey" FOREIGN KEY ("superAdminId") REFERENCES public."SuperAdmin"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: sa
--

REVOKE USAGE ON SCHEMA public FROM PUBLIC;


--
-- PostgreSQL database dump complete
--

\unrestrict wJsA8cPd9MeOYIfGHixy8nuuMz0zHeXIGvmwCRqChL80R2Nr7WvaKj7mcIdqvpV

