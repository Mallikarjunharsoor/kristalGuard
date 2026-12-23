--
-- PostgreSQL database dump
--

\restrict o8suxHZj80cR8o5PFLnZfoF6KO2LXPt4MRo5a8bePleTAa0lUWwxQIdD4tmA7SP

-- Dumped from database version 18.7
-- Dumped by pg_dump version 18.7

-- Started on 2026-12-23 15:39:36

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
-- TOC entry 894 (class 1247 OID 16729)
-- Name: AssignmentStatus; Type: TYPE; Schema: public; Owner: avnadmin
--

CREATE TYPE public."AssignmentStatus" AS ENUM (
    'ACTIVE',
    'PARTIALLY_RETURNED',
    'RETURNED'
);


ALTER TYPE public."AssignmentStatus" OWNER TO avnadmin;

--
-- TOC entry 882 (class 1247 OID 16636)
-- Name: MovementType; Type: TYPE; Schema: public; Owner: avnadmin
--

CREATE TYPE public."MovementType" AS ENUM (
    'PURCHASE',
    'TRANSFER_IN',
    'TRANSFER_OUT',
    'ASSIGNMENT',
    'RETURN',
    'EXPENDITURE',
    'OPENING_BALANCE'
);


ALTER TYPE public."MovementType" OWNER TO avnadmin;

--
-- TOC entry 888 (class 1247 OID 16680)
-- Name: TransferStatus; Type: TYPE; Schema: public; Owner: avnadmin
--

CREATE TYPE public."TransferStatus" AS ENUM (
    'PENDING',
    'COMPLETED',
    'REJECTED'
);


ALTER TYPE public."TransferStatus" OWNER TO avnadmin;

--
-- TOC entry 864 (class 1247 OID 16511)
-- Name: UserRole; Type: TYPE; Schema: public; Owner: avnadmin
--

CREATE TYPE public."UserRole" AS ENUM (
    'ADMIN',
    'BASE_COMMANDER',
    'LOGISTICS_OFFICER'
);


ALTER TYPE public."UserRole" OWNER TO avnadmin;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 222 (class 1259 OID 16547)
-- Name: Asset; Type: TABLE; Schema: public; Owner: avnadmin
--

CREATE TABLE public."Asset" (
    id text NOT NULL,
    name text NOT NULL,
    "assetCode" text NOT NULL,
    category text NOT NULL,
    description text,
    unit text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Asset" OWNER TO avnadmin;

--
-- TOC entry 227 (class 1259 OID 16735)
-- Name: Assignment; Type: TABLE; Schema: public; Owner: avnadmin
--

CREATE TABLE public."Assignment" (
    id text NOT NULL,
    "baseId" text NOT NULL,
    "assetId" text NOT NULL,
    quantity integer NOT NULL,
    "quantityReturned" integer DEFAULT 0 NOT NULL,
    "assignedTo" text NOT NULL,
    purpose text NOT NULL,
    "assignmentDate" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "expectedReturnDate" timestamp(3) without time zone,
    "referenceNumber" text NOT NULL,
    status public."AssignmentStatus" DEFAULT 'ACTIVE'::public."AssignmentStatus" NOT NULL,
    "assignedById" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Assignment" OWNER TO avnadmin;

--
-- TOC entry 221 (class 1259 OID 16533)
-- Name: Base; Type: TABLE; Schema: public; Owner: avnadmin
--

CREATE TABLE public."Base" (
    id text NOT NULL,
    name text NOT NULL,
    code text NOT NULL,
    location text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Base" OWNER TO avnadmin;

--
-- TOC entry 228 (class 1259 OID 16775)
-- Name: Expenditure; Type: TABLE; Schema: public; Owner: avnadmin
--

CREATE TABLE public."Expenditure" (
    id text NOT NULL,
    "baseId" text NOT NULL,
    "assetId" text NOT NULL,
    quantity integer NOT NULL,
    reason text NOT NULL,
    "expenditureDate" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "referenceNumber" text NOT NULL,
    "recordedById" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Expenditure" OWNER TO avnadmin;

--
-- TOC entry 223 (class 1259 OID 16562)
-- Name: Inventory; Type: TABLE; Schema: public; Owner: avnadmin
--

CREATE TABLE public."Inventory" (
    id text NOT NULL,
    "baseId" text NOT NULL,
    "assetId" text NOT NULL,
    "quantityOnHand" integer DEFAULT 0 NOT NULL,
    "quantityAssigned" integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Inventory" OWNER TO avnadmin;

--
-- TOC entry 224 (class 1259 OID 16598)
-- Name: Purchase; Type: TABLE; Schema: public; Owner: avnadmin
--

CREATE TABLE public."Purchase" (
    id text NOT NULL,
    "baseId" text NOT NULL,
    "assetId" text NOT NULL,
    quantity integer NOT NULL,
    "unitCost" numeric(12,2) NOT NULL,
    "totalCost" numeric(14,2) NOT NULL,
    supplier text NOT NULL,
    "purchaseDate" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "referenceNumber" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "recordedById" text NOT NULL
);


ALTER TABLE public."Purchase" OWNER TO avnadmin;

--
-- TOC entry 225 (class 1259 OID 16649)
-- Name: StockMovement; Type: TABLE; Schema: public; Owner: avnadmin
--

CREATE TABLE public."StockMovement" (
    id text NOT NULL,
    "baseId" text NOT NULL,
    "assetId" text NOT NULL,
    "movementType" public."MovementType" NOT NULL,
    quantity integer NOT NULL,
    "referenceId" text,
    "recordedById" text NOT NULL,
    notes text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "occurredAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."StockMovement" OWNER TO avnadmin;

--
-- TOC entry 226 (class 1259 OID 16687)
-- Name: Transfer; Type: TABLE; Schema: public; Owner: avnadmin
--

CREATE TABLE public."Transfer" (
    id text NOT NULL,
    "sourceBaseId" text NOT NULL,
    "destinationBaseId" text NOT NULL,
    "assetId" text NOT NULL,
    quantity integer NOT NULL,
    "transferDate" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "referenceNumber" text NOT NULL,
    status public."TransferStatus" DEFAULT 'COMPLETED'::public."TransferStatus" NOT NULL,
    "initiatedById" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Transfer" OWNER TO avnadmin;

--
-- TOC entry 220 (class 1259 OID 16517)
-- Name: User; Type: TABLE; Schema: public; Owner: avnadmin
--

CREATE TABLE public."User" (
    id text NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    "passwordHash" text NOT NULL,
    role public."UserRole" DEFAULT 'LOGISTICS_OFFICER'::public."UserRole" NOT NULL,
    "baseId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."User" OWNER TO avnadmin;

--
-- TOC entry 219 (class 1259 OID 16496)
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: avnadmin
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


ALTER TABLE public._prisma_migrations OWNER TO avnadmin;

--
-- TOC entry 4594 (class 0 OID 16547)
-- Dependencies: 222
-- Data for Name: Asset; Type: TABLE DATA; Schema: public; Owner: avnadmin
--

COPY public."Asset" (id, name, "assetCode", category, description, unit, "createdAt", "updatedAt") FROM stdin;
3d4ed726-362a-4623-90ab-1e7020b90fd2	Military Transport Truck	AST001	Vehicles	Heavy-duty military transport vehicle	Units	2026-12-23 07:25:30.532	2026-12-23 07:25:30.532
9f00d6e7-8985-4b0c-9201-af38c219f58f	Utility Vehicle	AST002	Vehicles	General purpose utility vehicle	Units	2026-12-23 07:25:30.58	2026-12-23 07:25:30.58
f7422ab3-a18b-4533-b7b4-326f0fc21c56	Communication Radio	AST003	Communication	Portable military communication equipment	Units	2026-12-23 07:25:30.639	2026-12-23 07:25:30.639
60efc756-4766-4a90-89a6-156a9a51dadb	Satellite Communication System	AST004	Communication	Satellite communication equipment	Units	2026-12-23 07:25:30.694	2026-12-23 07:25:30.694
0c80e3cd-5c7f-4ea4-81a2-ae1ef0e0b515	Medical Kit	AST005	Medical	Emergency medical supply kit	Kits	2026-12-23 07:25:30.741	2026-12-23 07:25:30.741
05f01022-8b6f-4f20-b54e-3268a8401b7f	First Aid Supplies	AST006	Medical	Medical first aid supplies	Boxes	2026-12-23 07:25:30.799	2026-12-23 07:25:30.799
139ccb5a-8e8a-4c9b-baae-9fc90393ebbd	Protective Helmet	AST007	Protective Equipment	Protective headgear	Units	2026-12-23 07:25:30.861	2026-12-23 07:25:30.861
8a9dcc44-b36d-43e9-9495-dc3abbdccbfb	Bullet Resistant Vest	AST008	Protective Equipment	Personal protective equipment	Units	2026-12-23 07:25:31.011	2026-12-23 07:25:31.011
bf0a329e-22d4-4aba-836d-e6e86633152f	Night Vision Device	AST009	Electronics	Night observation equipment	Units	2026-12-23 07:25:31.061	2026-12-23 07:25:31.061
7fae9667-db3a-40a7-898e-59e7b5b42b15	Power Generator	AST010	Electrical	Portable power generator	Units	2026-12-23 07:25:31.12	2026-12-23 07:25:31.12
8a90b912-178c-4796-91c4-6fc85d60d8cf	Engineering Toolkit	AST011	Engineering	General engineering maintenance toolkit	Kits	2026-12-23 07:25:31.166	2026-12-23 07:25:31.166
c53ee2db-ab1d-46e6-94c6-aa99d9619f27	Fuel Container	AST012	General Supplies	Military fuel storage container	Units	2026-12-23 07:25:31.233	2026-12-23 07:25:31.233
\.


--
-- TOC entry 4599 (class 0 OID 16735)
-- Dependencies: 227
-- Data for Name: Assignment; Type: TABLE DATA; Schema: public; Owner: avnadmin
--

COPY public."Assignment" (id, "baseId", "assetId", quantity, "quantityReturned", "assignedTo", purpose, "assignmentDate", "expectedReturnDate", "referenceNumber", status, "assignedById", "createdAt", "updatedAt") FROM stdin;
6b0015bb-4adc-49e2-93f9-56e3fd43d1c5	3f01b597-3056-434f-bfb6-945f794cbca2	9f00d6e7-8985-4b0c-9201-af38c219f58f	2	0	Rajesh Khanna	for inventoru purpose	2026-12-22 18:30:00	2026-12-27 18:30:00	Tata-0001	ACTIVE	b6dd3a64-74d7-4be5-a79b-da6f862831b2	2026-12-23 07:53:17.541	2026-12-23 07:53:17.541
\.


--
-- TOC entry 4593 (class 0 OID 16533)
-- Dependencies: 221
-- Data for Name: Base; Type: TABLE DATA; Schema: public; Owner: avnadmin
--

COPY public."Base" (id, name, code, location, "createdAt", "updatedAt") FROM stdin;
d8e0e128-ed66-4dd0-a1ec-7f40ae76683d	Southern Command Base	SBC001	Bengaluru Karnataka	2026-12-23 06:38:04.676	2026-12-23 06:38:04.676
3f01b597-3056-434f-bfb6-945f794cbca2	Southern Command	SC001	Pune, Maharashtra	2026-12-23 07:25:30.245	2026-12-23 07:25:30.245
da1d5440-e566-463e-b5c5-2af4be28772d	Western Command	WC001	Chandigarh, Punjab	2026-12-23 07:25:30.342	2026-12-23 07:25:30.342
443fa3bc-34ad-43f5-b92b-fb160708e7cc	Northern Command	NC001	Udhampur, Jammu and Kashmir	2026-12-23 07:25:30.384	2026-12-23 07:25:30.384
32e2e753-e3f1-41a8-994a-f783d7b54d36	Eastern Command	EC001	Kolkata, West Bengal	2026-12-23 07:25:30.42	2026-12-23 07:25:30.42
\.


--
-- TOC entry 4600 (class 0 OID 16775)
-- Dependencies: 228
-- Data for Name: Expenditure; Type: TABLE DATA; Schema: public; Owner: avnadmin
--

COPY public."Expenditure" (id, "baseId", "assetId", quantity, reason, "expenditureDate", "referenceNumber", "recordedById", "createdAt", "updatedAt") FROM stdin;
22b27242-086f-4faf-8c5b-f85ffaaa96bd	3f01b597-3056-434f-bfb6-945f794cbca2	9f00d6e7-8985-4b0c-9201-af38c219f58f	3	These have some issues	2026-12-23 12:00:00	Tata-0001	b6dd3a64-74d7-4be5-a79b-da6f862831b2	2026-12-23 08:00:44.856	2026-12-23 08:00:44.856
\.


--
-- TOC entry 4595 (class 0 OID 16562)
-- Dependencies: 223
-- Data for Name: Inventory; Type: TABLE DATA; Schema: public; Owner: avnadmin
--

COPY public."Inventory" (id, "baseId", "assetId", "quantityOnHand", "quantityAssigned", "createdAt", "updatedAt") FROM stdin;
9d62c290-409a-4a4b-8550-d3b12e60e953	3f01b597-3056-434f-bfb6-945f794cbca2	3d4ed726-362a-4623-90ab-1e7020b90fd2	20	0	2026-12-23 07:25:32.5	2026-12-23 07:25:32.5
fd4d758a-1b18-4eab-8ddf-abe97670898d	3f01b597-3056-434f-bfb6-945f794cbca2	f7422ab3-a18b-4533-b7b4-326f0fc21c56	30	0	2026-12-23 07:25:32.997	2026-12-23 07:25:32.997
2859ab0c-cad5-4db0-ba9e-77a45bd95514	3f01b597-3056-434f-bfb6-945f794cbca2	60efc756-4766-4a90-89a6-156a9a51dadb	35	0	2026-12-23 07:25:33.253	2026-12-23 07:25:33.253
8025ee4e-04b1-436b-beed-9c85d21663c1	3f01b597-3056-434f-bfb6-945f794cbca2	0c80e3cd-5c7f-4ea4-81a2-ae1ef0e0b515	40	0	2026-12-23 07:25:33.552	2026-12-23 07:25:33.552
75cf9d39-bf56-4097-9224-2f9af15658ba	3f01b597-3056-434f-bfb6-945f794cbca2	05f01022-8b6f-4f20-b54e-3268a8401b7f	45	0	2026-12-23 07:25:33.823	2026-12-23 07:25:33.823
8e12d5b7-7376-4b55-a500-b705b464c2ee	3f01b597-3056-434f-bfb6-945f794cbca2	139ccb5a-8e8a-4c9b-baae-9fc90393ebbd	50	0	2026-12-23 07:25:34.08	2026-12-23 07:25:34.08
f13b07b2-2f90-45d8-a542-b57f6691d76c	3f01b597-3056-434f-bfb6-945f794cbca2	8a9dcc44-b36d-43e9-9495-dc3abbdccbfb	55	0	2026-12-23 07:25:34.395	2026-12-23 07:25:34.395
679e34e6-3662-476b-adb8-46157ea3e220	3f01b597-3056-434f-bfb6-945f794cbca2	bf0a329e-22d4-4aba-836d-e6e86633152f	60	0	2026-12-23 07:25:34.68	2026-12-23 07:25:34.68
c33f5265-add9-4bdc-a02a-5dc8d3e7c030	3f01b597-3056-434f-bfb6-945f794cbca2	7fae9667-db3a-40a7-898e-59e7b5b42b15	65	0	2026-12-23 07:25:34.954	2026-12-23 07:25:34.954
080f433e-6b67-4152-a058-acfe64005d12	3f01b597-3056-434f-bfb6-945f794cbca2	8a90b912-178c-4796-91c4-6fc85d60d8cf	70	0	2026-12-23 07:25:35.194	2026-12-23 07:25:35.194
fd5a6af0-1ce3-4a1f-8ede-e457577b0fa7	3f01b597-3056-434f-bfb6-945f794cbca2	c53ee2db-ab1d-46e6-94c6-aa99d9619f27	75	0	2026-12-23 07:25:35.515	2026-12-23 07:25:35.515
e946c074-a263-41eb-8b10-75bd7778b991	da1d5440-e566-463e-b5c5-2af4be28772d	3d4ed726-362a-4623-90ab-1e7020b90fd2	30	0	2026-12-23 07:25:35.738	2026-12-23 07:25:35.738
fa76e332-3570-4d09-bfec-61d0831365aa	da1d5440-e566-463e-b5c5-2af4be28772d	f7422ab3-a18b-4533-b7b4-326f0fc21c56	40	0	2026-12-23 07:25:36.315	2026-12-23 07:25:36.315
166fc9c9-2be8-44e4-a88f-9bcf7925f7ed	da1d5440-e566-463e-b5c5-2af4be28772d	60efc756-4766-4a90-89a6-156a9a51dadb	45	0	2026-12-23 07:25:36.621	2026-12-23 07:25:36.621
76bc686b-a827-40f9-9146-303f210684d0	da1d5440-e566-463e-b5c5-2af4be28772d	0c80e3cd-5c7f-4ea4-81a2-ae1ef0e0b515	50	0	2026-12-23 07:25:36.895	2026-12-23 07:25:36.895
2ab03ea7-258a-470c-b465-35dd72713bd9	da1d5440-e566-463e-b5c5-2af4be28772d	05f01022-8b6f-4f20-b54e-3268a8401b7f	55	0	2026-12-23 07:25:37.165	2026-12-23 07:25:37.165
531a1ef3-27d9-4307-b044-b3adf141c99a	da1d5440-e566-463e-b5c5-2af4be28772d	139ccb5a-8e8a-4c9b-baae-9fc90393ebbd	60	0	2026-12-23 07:25:37.4	2026-12-23 07:25:37.4
71469382-3b0e-4ec6-8ec2-ec54fac36527	da1d5440-e566-463e-b5c5-2af4be28772d	8a9dcc44-b36d-43e9-9495-dc3abbdccbfb	65	0	2026-12-23 07:25:37.663	2026-12-23 07:25:37.663
3c2c2771-f4dd-4923-a583-24374cff3ef0	da1d5440-e566-463e-b5c5-2af4be28772d	bf0a329e-22d4-4aba-836d-e6e86633152f	70	0	2026-12-23 07:25:37.864	2026-12-23 07:25:37.864
92bb9096-ccdd-4813-a049-fecdffe3f9b0	da1d5440-e566-463e-b5c5-2af4be28772d	7fae9667-db3a-40a7-898e-59e7b5b42b15	75	0	2026-12-23 07:25:38.103	2026-12-23 07:25:38.103
ac62c08a-1bf7-4926-a776-0fbfa1f7ee17	da1d5440-e566-463e-b5c5-2af4be28772d	8a90b912-178c-4796-91c4-6fc85d60d8cf	80	0	2026-12-23 07:25:38.378	2026-12-23 07:25:38.378
a26b07d0-508f-4b79-a307-c8105d235e65	da1d5440-e566-463e-b5c5-2af4be28772d	c53ee2db-ab1d-46e6-94c6-aa99d9619f27	85	0	2026-12-23 07:25:38.638	2026-12-23 07:25:38.638
6f566241-a144-4b0e-b3b2-fa7c163c10c6	443fa3bc-34ad-43f5-b92b-fb160708e7cc	3d4ed726-362a-4623-90ab-1e7020b90fd2	40	0	2026-12-23 07:25:38.882	2026-12-23 07:25:38.882
8e30d98f-8b7b-41e9-9819-57ddedab2b8e	443fa3bc-34ad-43f5-b92b-fb160708e7cc	9f00d6e7-8985-4b0c-9201-af38c219f58f	45	0	2026-12-23 07:25:39.13	2026-12-23 07:25:39.13
1c6ff819-4c63-43b1-9d4e-ce7d67be5d2d	443fa3bc-34ad-43f5-b92b-fb160708e7cc	f7422ab3-a18b-4533-b7b4-326f0fc21c56	50	0	2026-12-23 07:25:39.359	2026-12-23 07:25:39.359
895243c6-938f-4ee5-8bca-dd06d1d01198	da1d5440-e566-463e-b5c5-2af4be28772d	9f00d6e7-8985-4b0c-9201-af38c219f58f	45	0	2026-12-23 07:25:36.045	2026-12-23 08:05:21.916
a27c769d-d00a-4932-98b3-c3bcce63e187	443fa3bc-34ad-43f5-b92b-fb160708e7cc	60efc756-4766-4a90-89a6-156a9a51dadb	55	0	2026-12-23 07:25:39.634	2026-12-23 07:25:39.634
e96bcb09-9f21-4f22-a54c-35d306be4ca2	443fa3bc-34ad-43f5-b92b-fb160708e7cc	0c80e3cd-5c7f-4ea4-81a2-ae1ef0e0b515	60	0	2026-12-23 07:25:39.875	2026-12-23 07:25:39.875
9b8861ad-a85f-468e-9d8d-14763f91ddda	443fa3bc-34ad-43f5-b92b-fb160708e7cc	05f01022-8b6f-4f20-b54e-3268a8401b7f	65	0	2026-12-23 07:25:40.16	2026-12-23 07:25:40.16
7218dc03-9a07-46eb-a5da-2e245d0e63b6	443fa3bc-34ad-43f5-b92b-fb160708e7cc	139ccb5a-8e8a-4c9b-baae-9fc90393ebbd	70	0	2026-12-23 07:25:40.431	2026-12-23 07:25:40.431
5473c693-9d41-4708-89c8-a9d994693778	443fa3bc-34ad-43f5-b92b-fb160708e7cc	8a9dcc44-b36d-43e9-9495-dc3abbdccbfb	75	0	2026-12-23 07:25:40.694	2026-12-23 07:25:40.694
bde015da-ac46-4980-a6ca-4c6d44062011	443fa3bc-34ad-43f5-b92b-fb160708e7cc	bf0a329e-22d4-4aba-836d-e6e86633152f	80	0	2026-12-23 07:25:40.949	2026-12-23 07:25:40.949
33e6fa58-2cd3-4694-93de-425dedf634d0	443fa3bc-34ad-43f5-b92b-fb160708e7cc	7fae9667-db3a-40a7-898e-59e7b5b42b15	85	0	2026-12-23 07:25:41.187	2026-12-23 07:25:41.187
5f2958db-4776-44a3-9bcf-808afe704713	443fa3bc-34ad-43f5-b92b-fb160708e7cc	8a90b912-178c-4796-91c4-6fc85d60d8cf	90	0	2026-12-23 07:25:41.532	2026-12-23 07:25:41.532
d61bf8c4-cc09-4640-94ad-a014ea551d38	443fa3bc-34ad-43f5-b92b-fb160708e7cc	c53ee2db-ab1d-46e6-94c6-aa99d9619f27	95	0	2026-12-23 07:25:41.803	2026-12-23 07:25:41.803
a1e37565-5914-43d3-b99b-aadc705962c7	32e2e753-e3f1-41a8-994a-f783d7b54d36	3d4ed726-362a-4623-90ab-1e7020b90fd2	50	0	2026-12-23 07:25:42.07	2026-12-23 07:25:42.07
bdaa8483-1d58-4067-bc09-1b69b04081af	32e2e753-e3f1-41a8-994a-f783d7b54d36	9f00d6e7-8985-4b0c-9201-af38c219f58f	55	0	2026-12-23 07:25:42.301	2026-12-23 07:25:42.301
6daae894-c10c-4648-872d-cc081dcada3e	32e2e753-e3f1-41a8-994a-f783d7b54d36	f7422ab3-a18b-4533-b7b4-326f0fc21c56	60	0	2026-12-23 07:25:42.561	2026-12-23 07:25:42.561
5a3c40c9-ff59-4d1c-a323-74664bc0836f	32e2e753-e3f1-41a8-994a-f783d7b54d36	60efc756-4766-4a90-89a6-156a9a51dadb	65	0	2026-12-23 07:25:42.788	2026-12-23 07:25:42.788
3c9a2566-c3bd-4e19-8e9e-7b6f34986894	32e2e753-e3f1-41a8-994a-f783d7b54d36	0c80e3cd-5c7f-4ea4-81a2-ae1ef0e0b515	70	0	2026-12-23 07:25:42.998	2026-12-23 07:25:42.998
d91c07e8-a119-4926-a9b9-98ce7ec534c5	32e2e753-e3f1-41a8-994a-f783d7b54d36	05f01022-8b6f-4f20-b54e-3268a8401b7f	75	0	2026-12-23 07:25:43.255	2026-12-23 07:25:43.255
98a1d5cd-6c7e-4d9c-8401-14b14ff2cf9f	32e2e753-e3f1-41a8-994a-f783d7b54d36	139ccb5a-8e8a-4c9b-baae-9fc90393ebbd	80	0	2026-12-23 07:25:43.514	2026-12-23 07:25:43.514
a8da0084-6da8-4886-9234-b3a56b312745	32e2e753-e3f1-41a8-994a-f783d7b54d36	8a9dcc44-b36d-43e9-9495-dc3abbdccbfb	85	0	2026-12-23 07:25:43.774	2026-12-23 07:25:43.774
6159af93-3f10-4d4a-9923-cd92f6fc5041	32e2e753-e3f1-41a8-994a-f783d7b54d36	bf0a329e-22d4-4aba-836d-e6e86633152f	90	0	2026-12-23 07:25:44.564	2026-12-23 07:25:44.564
bd62fa8e-c099-4426-89b3-dc66ba72cf3e	32e2e753-e3f1-41a8-994a-f783d7b54d36	7fae9667-db3a-40a7-898e-59e7b5b42b15	95	0	2026-12-23 07:25:44.799	2026-12-23 07:25:44.799
8d80bd1f-c43c-4d54-a463-1db968fb2901	32e2e753-e3f1-41a8-994a-f783d7b54d36	8a90b912-178c-4796-91c4-6fc85d60d8cf	100	0	2026-12-23 07:25:45.074	2026-12-23 07:25:45.074
41eb072e-59a0-4e3e-aaa9-e4b801f0a360	32e2e753-e3f1-41a8-994a-f783d7b54d36	c53ee2db-ab1d-46e6-94c6-aa99d9619f27	105	0	2026-12-23 07:25:45.357	2026-12-23 07:25:45.357
f0bb2508-fe71-4ed3-b9cb-9e3d92ad19d0	d8e0e128-ed66-4dd0-a1ec-7f40ae76683d	f7422ab3-a18b-4533-b7b4-326f0fc21c56	50	0	2026-12-23 07:31:43.265	2026-12-23 07:31:43.265
22986674-2c1b-4268-93d4-b82855ae1ac9	3f01b597-3056-434f-bfb6-945f794cbca2	9f00d6e7-8985-4b0c-9201-af38c219f58f	62	2	2026-12-23 07:25:32.748	2026-12-23 08:05:21.853
\.


--
-- TOC entry 4596 (class 0 OID 16598)
-- Dependencies: 224
-- Data for Name: Purchase; Type: TABLE DATA; Schema: public; Owner: avnadmin
--

COPY public."Purchase" (id, "baseId", "assetId", quantity, "unitCost", "totalCost", supplier, "purchaseDate", "referenceNumber", "createdAt", "recordedById") FROM stdin;
9f09caf3-63bd-4f0f-b89c-44c6c2e22776	d8e0e128-ed66-4dd0-a1ec-7f40ae76683d	f7422ab3-a18b-4533-b7b4-326f0fc21c56	50	500.00	25000.00	Nokia Limited	2026-12-23 00:00:00	Nokia001	2026-12-23 07:31:43.331	3c585b4c-9e35-4fd9-add5-756c5aa00462
c0f34bd6-08e8-4473-810b-e1915a794cc3	3f01b597-3056-434f-bfb6-945f794cbca2	9f00d6e7-8985-4b0c-9201-af38c219f58f	50	100000.00	5000000.00	Tata Motors	2026-12-23 00:00:00	Tata001	2026-12-23 07:41:32.294	b6dd3a64-74d7-4be5-a79b-da6f862831b2
\.


--
-- TOC entry 4597 (class 0 OID 16649)
-- Dependencies: 225
-- Data for Name: StockMovement; Type: TABLE DATA; Schema: public; Owner: avnadmin
--

COPY public."StockMovement" (id, "baseId", "assetId", "movementType", quantity, "referenceId", "recordedById", notes, "createdAt", "occurredAt") FROM stdin;
ac690c02-6d81-407f-880d-0ac5f51142dd	3f01b597-3056-434f-bfb6-945f794cbca2	3d4ed726-362a-4623-90ab-1e7020b90fd2	OPENING_BALANCE	20	SEED-OPENING-SC001-AST001	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:32.636	2026-12-23 07:25:32.636
93537dbc-1d93-4e32-95b6-86e1f8ba3a45	3f01b597-3056-434f-bfb6-945f794cbca2	9f00d6e7-8985-4b0c-9201-af38c219f58f	OPENING_BALANCE	25	SEED-OPENING-SC001-AST002	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:32.88	2026-12-23 07:25:32.88
c574d712-9774-4f48-933b-c1e6e9e0ac34	3f01b597-3056-434f-bfb6-945f794cbca2	f7422ab3-a18b-4533-b7b4-326f0fc21c56	OPENING_BALANCE	30	SEED-OPENING-SC001-AST003	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:33.14	2026-12-23 07:25:33.14
db964989-968b-4e9e-9849-6ed54c31762e	3f01b597-3056-434f-bfb6-945f794cbca2	60efc756-4766-4a90-89a6-156a9a51dadb	OPENING_BALANCE	35	SEED-OPENING-SC001-AST004	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:33.425	2026-12-23 07:25:33.425
7b83dfca-122b-4096-93dd-1779dfcdd802	3f01b597-3056-434f-bfb6-945f794cbca2	0c80e3cd-5c7f-4ea4-81a2-ae1ef0e0b515	OPENING_BALANCE	40	SEED-OPENING-SC001-AST005	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:33.725	2026-12-23 07:25:33.725
ddbaf44a-c55d-4165-84b0-2819fb1e2735	3f01b597-3056-434f-bfb6-945f794cbca2	05f01022-8b6f-4f20-b54e-3268a8401b7f	OPENING_BALANCE	45	SEED-OPENING-SC001-AST006	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:33.976	2026-12-23 07:25:33.976
5c342b33-f030-4562-957d-a5bfbe6ca74b	3f01b597-3056-434f-bfb6-945f794cbca2	139ccb5a-8e8a-4c9b-baae-9fc90393ebbd	OPENING_BALANCE	50	SEED-OPENING-SC001-AST007	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:34.275	2026-12-23 07:25:34.275
2977de80-6218-45c8-adbb-b9b231db2355	3f01b597-3056-434f-bfb6-945f794cbca2	8a9dcc44-b36d-43e9-9495-dc3abbdccbfb	OPENING_BALANCE	55	SEED-OPENING-SC001-AST008	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:34.555	2026-12-23 07:25:34.555
983f7382-800f-4590-95fd-0294293e89ae	3f01b597-3056-434f-bfb6-945f794cbca2	bf0a329e-22d4-4aba-836d-e6e86633152f	OPENING_BALANCE	60	SEED-OPENING-SC001-AST009	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:34.856	2026-12-23 07:25:34.856
7246df65-10f3-4c1f-80b7-eaef17c53195	3f01b597-3056-434f-bfb6-945f794cbca2	7fae9667-db3a-40a7-898e-59e7b5b42b15	OPENING_BALANCE	65	SEED-OPENING-SC001-AST010	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:35.096	2026-12-23 07:25:35.096
a6611013-ed15-4fc5-9b5d-e0ea745a573e	3f01b597-3056-434f-bfb6-945f794cbca2	8a90b912-178c-4796-91c4-6fc85d60d8cf	OPENING_BALANCE	70	SEED-OPENING-SC001-AST011	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:35.375	2026-12-23 07:25:35.375
c23df91d-4550-472d-af45-1c8baf7d466b	3f01b597-3056-434f-bfb6-945f794cbca2	c53ee2db-ab1d-46e6-94c6-aa99d9619f27	OPENING_BALANCE	75	SEED-OPENING-SC001-AST012	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:35.645	2026-12-23 07:25:35.645
4ad0e26a-6b62-4ff1-b0d9-006ab6979c95	da1d5440-e566-463e-b5c5-2af4be28772d	3d4ed726-362a-4623-90ab-1e7020b90fd2	OPENING_BALANCE	30	SEED-OPENING-WC001-AST001	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:35.943	2026-12-23 07:25:35.943
e126e2b0-5c62-4601-bd7d-ab080fb1a45d	da1d5440-e566-463e-b5c5-2af4be28772d	9f00d6e7-8985-4b0c-9201-af38c219f58f	OPENING_BALANCE	35	SEED-OPENING-WC001-AST002	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:36.23	2026-12-23 07:25:36.23
6f3dfcfa-8cd4-4866-b9d4-c87320d1f269	da1d5440-e566-463e-b5c5-2af4be28772d	f7422ab3-a18b-4533-b7b4-326f0fc21c56	OPENING_BALANCE	40	SEED-OPENING-WC001-AST003	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:36.502	2026-12-23 07:25:36.502
7fe56b79-b560-4b34-9108-1250dbcbf711	da1d5440-e566-463e-b5c5-2af4be28772d	60efc756-4766-4a90-89a6-156a9a51dadb	OPENING_BALANCE	45	SEED-OPENING-WC001-AST004	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:36.775	2026-12-23 07:25:36.775
b33bc859-3820-481b-8c5e-6781492f3406	da1d5440-e566-463e-b5c5-2af4be28772d	0c80e3cd-5c7f-4ea4-81a2-ae1ef0e0b515	OPENING_BALANCE	50	SEED-OPENING-WC001-AST005	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:37.072	2026-12-23 07:25:37.072
4a0c3821-3a32-48bf-939b-d4d12f3a0ab6	da1d5440-e566-463e-b5c5-2af4be28772d	05f01022-8b6f-4f20-b54e-3268a8401b7f	OPENING_BALANCE	55	SEED-OPENING-WC001-AST006	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:37.321	2026-12-23 07:25:37.321
dbb8af31-fdb0-4450-8ee8-a5480781d2c8	da1d5440-e566-463e-b5c5-2af4be28772d	139ccb5a-8e8a-4c9b-baae-9fc90393ebbd	OPENING_BALANCE	60	SEED-OPENING-WC001-AST007	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:37.569	2026-12-23 07:25:37.569
05bd828f-cd18-474d-89d5-bf90c4f7ed0d	da1d5440-e566-463e-b5c5-2af4be28772d	8a9dcc44-b36d-43e9-9495-dc3abbdccbfb	OPENING_BALANCE	65	SEED-OPENING-WC001-AST008	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:37.786	2026-12-23 07:25:37.786
be5194e3-794d-4e39-b6c4-ed1c730943c1	da1d5440-e566-463e-b5c5-2af4be28772d	bf0a329e-22d4-4aba-836d-e6e86633152f	OPENING_BALANCE	70	SEED-OPENING-WC001-AST009	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:37.996	2026-12-23 07:25:37.996
49b36bdf-d0de-4418-b8c4-40de517502f8	da1d5440-e566-463e-b5c5-2af4be28772d	7fae9667-db3a-40a7-898e-59e7b5b42b15	OPENING_BALANCE	75	SEED-OPENING-WC001-AST010	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:38.261	2026-12-23 07:25:38.261
abd8fcbc-b937-469a-be33-8af59ac93565	da1d5440-e566-463e-b5c5-2af4be28772d	8a90b912-178c-4796-91c4-6fc85d60d8cf	OPENING_BALANCE	80	SEED-OPENING-WC001-AST011	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:38.52	2026-12-23 07:25:38.52
cf554930-95ab-476e-a98d-732e56383033	da1d5440-e566-463e-b5c5-2af4be28772d	c53ee2db-ab1d-46e6-94c6-aa99d9619f27	OPENING_BALANCE	85	SEED-OPENING-WC001-AST012	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:38.787	2026-12-23 07:25:38.787
e4c5fb5c-3e70-4d6c-9c5a-edd180514741	443fa3bc-34ad-43f5-b92b-fb160708e7cc	3d4ed726-362a-4623-90ab-1e7020b90fd2	OPENING_BALANCE	40	SEED-OPENING-NC001-AST001	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:39.035	2026-12-23 07:25:39.035
0ee495ea-1b19-4262-bd6d-0d4c7884ecb4	443fa3bc-34ad-43f5-b92b-fb160708e7cc	9f00d6e7-8985-4b0c-9201-af38c219f58f	OPENING_BALANCE	45	SEED-OPENING-NC001-AST002	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:39.259	2026-12-23 07:25:39.259
a23edfdb-ebec-43e4-93e1-aad089de8ec9	443fa3bc-34ad-43f5-b92b-fb160708e7cc	f7422ab3-a18b-4533-b7b4-326f0fc21c56	OPENING_BALANCE	50	SEED-OPENING-NC001-AST003	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:39.528	2026-12-23 07:25:39.528
3d304402-7ea2-4897-9f30-b08f985cef12	443fa3bc-34ad-43f5-b92b-fb160708e7cc	60efc756-4766-4a90-89a6-156a9a51dadb	OPENING_BALANCE	55	SEED-OPENING-NC001-AST004	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:39.776	2026-12-23 07:25:39.776
9f192916-bc81-44ec-b4f1-20116c22b6d5	443fa3bc-34ad-43f5-b92b-fb160708e7cc	0c80e3cd-5c7f-4ea4-81a2-ae1ef0e0b515	OPENING_BALANCE	60	SEED-OPENING-NC001-AST005	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:40.061	2026-12-23 07:25:40.061
1a8217f4-6f57-4017-aea1-11d59bb0e552	443fa3bc-34ad-43f5-b92b-fb160708e7cc	05f01022-8b6f-4f20-b54e-3268a8401b7f	OPENING_BALANCE	65	SEED-OPENING-NC001-AST006	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:40.324	2026-12-23 07:25:40.324
bfaabaad-bac4-4088-a0be-89c6b5362396	443fa3bc-34ad-43f5-b92b-fb160708e7cc	139ccb5a-8e8a-4c9b-baae-9fc90393ebbd	OPENING_BALANCE	70	SEED-OPENING-NC001-AST007	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:40.581	2026-12-23 07:25:40.581
5762ca29-acdf-4526-9061-2944ab555d45	443fa3bc-34ad-43f5-b92b-fb160708e7cc	8a9dcc44-b36d-43e9-9495-dc3abbdccbfb	OPENING_BALANCE	75	SEED-OPENING-NC001-AST008	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:40.82	2026-12-23 07:25:40.82
b8556c3c-b1c2-46fd-b768-6389d9526d2a	443fa3bc-34ad-43f5-b92b-fb160708e7cc	bf0a329e-22d4-4aba-836d-e6e86633152f	OPENING_BALANCE	80	SEED-OPENING-NC001-AST009	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:41.08	2026-12-23 07:25:41.08
e7f334fa-0e01-4059-a077-87bd3a4881c4	443fa3bc-34ad-43f5-b92b-fb160708e7cc	7fae9667-db3a-40a7-898e-59e7b5b42b15	OPENING_BALANCE	85	SEED-OPENING-NC001-AST010	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:41.415	2026-12-23 07:25:41.415
7d563e5b-dd87-48c2-8032-bf9374d933d1	443fa3bc-34ad-43f5-b92b-fb160708e7cc	8a90b912-178c-4796-91c4-6fc85d60d8cf	OPENING_BALANCE	90	SEED-OPENING-NC001-AST011	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:41.678	2026-12-23 07:25:41.678
1b101676-80a4-4a46-9bd1-c21499f79360	443fa3bc-34ad-43f5-b92b-fb160708e7cc	c53ee2db-ab1d-46e6-94c6-aa99d9619f27	OPENING_BALANCE	95	SEED-OPENING-NC001-AST012	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:41.96	2026-12-23 07:25:41.96
52866f4c-cf0d-41ec-88c3-5575244e1ded	32e2e753-e3f1-41a8-994a-f783d7b54d36	3d4ed726-362a-4623-90ab-1e7020b90fd2	OPENING_BALANCE	50	SEED-OPENING-EC001-AST001	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:42.206	2026-12-23 07:25:42.206
a55414aa-c9af-4718-a074-98fb35041213	32e2e753-e3f1-41a8-994a-f783d7b54d36	9f00d6e7-8985-4b0c-9201-af38c219f58f	OPENING_BALANCE	55	SEED-OPENING-EC001-AST002	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:42.455	2026-12-23 07:25:42.455
5c8eec1e-3a86-4fe4-ad6a-1ae2134fb2ba	32e2e753-e3f1-41a8-994a-f783d7b54d36	f7422ab3-a18b-4533-b7b4-326f0fc21c56	OPENING_BALANCE	60	SEED-OPENING-EC001-AST003	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:42.714	2026-12-23 07:25:42.714
0adb58d0-5a91-4996-a92e-bb6564e010fc	32e2e753-e3f1-41a8-994a-f783d7b54d36	60efc756-4766-4a90-89a6-156a9a51dadb	OPENING_BALANCE	65	SEED-OPENING-EC001-AST004	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:42.895	2026-12-23 07:25:42.895
fd34ef09-09a8-455a-b260-bb5b2bb4b553	32e2e753-e3f1-41a8-994a-f783d7b54d36	0c80e3cd-5c7f-4ea4-81a2-ae1ef0e0b515	OPENING_BALANCE	70	SEED-OPENING-EC001-AST005	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:43.162	2026-12-23 07:25:43.162
11d9658e-d6b0-4881-940c-8315526aff03	32e2e753-e3f1-41a8-994a-f783d7b54d36	05f01022-8b6f-4f20-b54e-3268a8401b7f	OPENING_BALANCE	75	SEED-OPENING-EC001-AST006	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:43.409	2026-12-23 07:25:43.409
15c8c719-57c0-472b-a35b-196f0300787a	32e2e753-e3f1-41a8-994a-f783d7b54d36	139ccb5a-8e8a-4c9b-baae-9fc90393ebbd	OPENING_BALANCE	80	SEED-OPENING-EC001-AST007	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:43.661	2026-12-23 07:25:43.661
81cfc32f-9cc0-41d6-8d8e-7a191c925aea	32e2e753-e3f1-41a8-994a-f783d7b54d36	8a9dcc44-b36d-43e9-9495-dc3abbdccbfb	OPENING_BALANCE	85	SEED-OPENING-EC001-AST008	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:44.034	2026-12-23 07:25:44.034
7ebef567-0c25-4670-b217-dd8e7763f4dd	32e2e753-e3f1-41a8-994a-f783d7b54d36	bf0a329e-22d4-4aba-836d-e6e86633152f	OPENING_BALANCE	90	SEED-OPENING-EC001-AST009	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:44.715	2026-12-23 07:25:44.715
0809cef6-ad70-446a-b9ae-6b23a90f12c5	32e2e753-e3f1-41a8-994a-f783d7b54d36	7fae9667-db3a-40a7-898e-59e7b5b42b15	OPENING_BALANCE	95	SEED-OPENING-EC001-AST010	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:44.979	2026-12-23 07:25:44.979
d40b951b-9f94-434c-ae3e-decd18cf8147	32e2e753-e3f1-41a8-994a-f783d7b54d36	8a90b912-178c-4796-91c4-6fc85d60d8cf	OPENING_BALANCE	100	SEED-OPENING-EC001-AST011	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:45.236	2026-12-23 07:25:45.236
4b54878f-b375-41e2-92e4-f3b06c6121c5	32e2e753-e3f1-41a8-994a-f783d7b54d36	c53ee2db-ab1d-46e6-94c6-aa99d9619f27	OPENING_BALANCE	105	SEED-OPENING-EC001-AST012	3c585b4c-9e35-4fd9-add5-756c5aa00462	Initial stock allocation	2026-12-23 07:25:45.515	2026-12-23 07:25:45.515
6b069f64-8e5d-40f9-8467-cbd7d9b8be37	d8e0e128-ed66-4dd0-a1ec-7f40ae76683d	f7422ab3-a18b-4533-b7b4-326f0fc21c56	PURCHASE	50	9f09caf3-63bd-4f0f-b89c-44c6c2e22776	3c585b4c-9e35-4fd9-add5-756c5aa00462	stock received through purchase	2026-12-23 07:31:43.387	2026-12-23 00:00:00
f17ce434-19ac-49ec-96e7-bc0fd6f105ee	3f01b597-3056-434f-bfb6-945f794cbca2	9f00d6e7-8985-4b0c-9201-af38c219f58f	PURCHASE	50	c0f34bd6-08e8-4473-810b-e1915a794cc3	b6dd3a64-74d7-4be5-a79b-da6f862831b2	stock received through purchase	2026-12-23 07:41:32.356	2026-12-23 00:00:00
153292ab-818e-4d5d-87ed-06a16e2de08d	3f01b597-3056-434f-bfb6-945f794cbca2	9f00d6e7-8985-4b0c-9201-af38c219f58f	ASSIGNMENT	2	6b0015bb-4adc-49e2-93f9-56e3fd43d1c5	b6dd3a64-74d7-4be5-a79b-da6f862831b2	Assets assigned to Rajesh Khanna	2026-12-23 07:53:17.615	2026-12-22 18:30:00
27b12ed4-8c01-4b1b-a961-a623d5347d9c	3f01b597-3056-434f-bfb6-945f794cbca2	9f00d6e7-8985-4b0c-9201-af38c219f58f	EXPENDITURE	3	22b27242-086f-4faf-8c5b-f85ffaaa96bd	b6dd3a64-74d7-4be5-a79b-da6f862831b2	These have some issues	2026-12-23 08:00:44.922	2026-12-23 12:00:00
6ae8d7f7-43bf-41cf-9ca6-904888cca873	3f01b597-3056-434f-bfb6-945f794cbca2	9f00d6e7-8985-4b0c-9201-af38c219f58f	TRANSFER_OUT	10	b5c2c801-a7c5-4471-b4c5-92237b26b854	b6dd3a64-74d7-4be5-a79b-da6f862831b2	Stock transferred to another base	2026-12-23 08:05:22.036	2026-12-23 12:00:00
887baba0-c591-49e1-9a06-27682b87c552	da1d5440-e566-463e-b5c5-2af4be28772d	9f00d6e7-8985-4b0c-9201-af38c219f58f	TRANSFER_IN	10	b5c2c801-a7c5-4471-b4c5-92237b26b854	b6dd3a64-74d7-4be5-a79b-da6f862831b2	Stock received from another base	2026-12-23 08:05:22.1	2026-12-23 12:00:00
\.


--
-- TOC entry 4598 (class 0 OID 16687)
-- Dependencies: 226
-- Data for Name: Transfer; Type: TABLE DATA; Schema: public; Owner: avnadmin
--

COPY public."Transfer" (id, "sourceBaseId", "destinationBaseId", "assetId", quantity, "transferDate", "referenceNumber", status, "initiatedById", "createdAt") FROM stdin;
b5c2c801-a7c5-4471-b4c5-92237b26b854	3f01b597-3056-434f-bfb6-945f794cbca2	da1d5440-e566-463e-b5c5-2af4be28772d	9f00d6e7-8985-4b0c-9201-af38c219f58f	10	2026-12-23 12:00:00	Tata001	COMPLETED	b6dd3a64-74d7-4be5-a79b-da6f862831b2	2026-12-23 08:05:21.981
\.


--
-- TOC entry 4592 (class 0 OID 16517)
-- Dependencies: 220
-- Data for Name: User; Type: TABLE DATA; Schema: public; Owner: avnadmin
--

COPY public."User" (id, name, email, "passwordHash", role, "baseId", "createdAt", "updatedAt") FROM stdin;
3c585b4c-9e35-4fd9-add5-756c5aa00462	System Administrator	admin@kristalguard.com	$2b$12$51RmhtbM30LiXfxeznFl2ORLhVF63Lh82ZBMqizm0nTIfO8r.vH7m	ADMIN	\N	2026-12-23 05:12:58.072	2026-12-23 05:12:58.072
dea7d5f8-5adf-4af7-b57f-c3bbe276c552	System operator	admin1@kristalguard.com	$2b$12$BeeOAsByvR1mhUEFhC8REOJn3981uUjShlghKsvHHunTukRMjoGQ2	ADMIN	\N	2026-12-23 06:51:50.823	2026-12-23 06:51:50.823
b6dd3a64-74d7-4be5-a79b-da6f862831b2	Rajesh Kumar	commander.south@kristalguard.com	$2b$12$KeiW39bRsNJwrdInUiV3euamAMlKgQhrPgkZFWNKL8iKpYJB2q9.a	BASE_COMMANDER	3f01b597-3056-434f-bfb6-945f794cbca2	2026-12-23 07:25:31.818	2026-12-23 07:25:31.818
2dd95ad9-5669-441c-bd9a-156baf88c1dd	Arjun Sharma	commander.west@kristalguard.com	$2b$12$KeiW39bRsNJwrdInUiV3euamAMlKgQhrPgkZFWNKL8iKpYJB2q9.a	BASE_COMMANDER	da1d5440-e566-463e-b5c5-2af4be28772d	2026-12-23 07:25:32.085	2026-12-23 07:25:32.085
c4805932-4633-43d7-a9ef-aba6c71c33d8	Vikram Singh	commander.north@kristalguard.com	$2b$12$KeiW39bRsNJwrdInUiV3euamAMlKgQhrPgkZFWNKL8iKpYJB2q9.a	BASE_COMMANDER	443fa3bc-34ad-43f5-b92b-fb160708e7cc	2026-12-23 07:25:32.145	2026-12-23 07:25:32.145
79f07516-50e2-4eaf-b592-6233210c66c9	Amit Verma	commander.east@kristalguard.com	$2b$12$KeiW39bRsNJwrdInUiV3euamAMlKgQhrPgkZFWNKL8iKpYJB2q9.a	BASE_COMMANDER	32e2e753-e3f1-41a8-994a-f783d7b54d36	2026-12-23 07:25:32.186	2026-12-23 07:25:32.186
8bb4b3ee-3590-4e09-b33b-5a9c0ce64f0b	Kiran Patil	logistics.south@kristalguard.com	$2b$12$KeiW39bRsNJwrdInUiV3euamAMlKgQhrPgkZFWNKL8iKpYJB2q9.a	LOGISTICS_OFFICER	3f01b597-3056-434f-bfb6-945f794cbca2	2026-12-23 07:25:32.251	2026-12-23 07:25:32.251
7077073f-e346-4e5a-a340-402d1859b3ce	Rahul Desai	logistics.west@kristalguard.com	$2b$12$KeiW39bRsNJwrdInUiV3euamAMlKgQhrPgkZFWNKL8iKpYJB2q9.a	LOGISTICS_OFFICER	da1d5440-e566-463e-b5c5-2af4be28772d	2026-12-23 07:25:32.296	2026-12-23 07:25:32.296
b0ab8c52-d5d3-44b5-8095-6c93c36aef54	Suresh Reddy	logistics.north@kristalguard.com	$2b$12$KeiW39bRsNJwrdInUiV3euamAMlKgQhrPgkZFWNKL8iKpYJB2q9.a	LOGISTICS_OFFICER	443fa3bc-34ad-43f5-b92b-fb160708e7cc	2026-12-23 07:25:32.335	2026-12-23 07:25:32.335
ab7d9fe0-b1ea-455c-818a-53546544a8cd	Manoj Das	logistics.east@kristalguard.com	$2b$12$KeiW39bRsNJwrdInUiV3euamAMlKgQhrPgkZFWNKL8iKpYJB2q9.a	LOGISTICS_OFFICER	32e2e753-e3f1-41a8-994a-f783d7b54d36	2026-12-23 07:25:32.394	2026-12-23 07:25:32.394
\.


--
-- TOC entry 4591 (class 0 OID 16496)
-- Dependencies: 219
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: avnadmin
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
1b5034dc-8ec4-412a-95a4-35088af43caf	2a7efbef2970e65baeefae20e8eb4e5a4f93c2f25df90ac98545892829e2572a	2026-12-22 19:45:46.061535+00	20261218161147_init	\N	\N	2026-12-22 19:45:45.146474+00	1
9e87a9f5-e13c-443c-a2ca-3ae6e58069a2	3f2cc8d852d4ad0ad7c687c77131f9391f18877a4f322b96de4638746009c7a6	2026-12-22 19:45:46.61965+00	20261220100010_add_purchase_model	\N	\N	2026-12-22 19:45:46.156862+00	1
b61bc080-f910-4894-b237-649c53bae5aa	87149dc4ac529c5572a625b31977b906bf1da79c044d02ad31ade32eca1ece1a	2026-12-22 19:45:46.99613+00	20261220100333_remove_purchase_quantity_default	\N	\N	2026-12-22 19:45:46.71643+00	1
dd7f6acd-c629-45a8-a6f5-5c20678ac70b	1c4ff581c66ddb99605f167a4335b3a1a602e32505176ab23e8cad8c48846c8c	2026-12-22 19:45:47.556101+00	20261220113717_add_stock_movement	\N	\N	2026-12-22 19:45:47.076111+00	1
6ac5b49f-cbbe-4ebe-862e-80b797e423ae	eec4cda21cf6bf9fc44259709b38eb97a39c0ef35d0d700619ffe6ada8815fb4	2026-12-22 19:45:48.236404+00	20261220160502_add_transfer	\N	\N	2026-12-22 19:45:47.654799+00	1
f75ca3dc-2683-4af1-82b2-cc1e5ff129aa	d57586334c49e0c5705b3594ce2c17db47817c1f9ca35e8f844b3d8aad6f7e2c	2026-12-22 19:45:48.895146+00	20261221060737_add_assignment	\N	\N	2026-12-22 19:45:48.355958+00	1
13fd4b8c-0ac1-4c32-977d-ebd68de977b6	768c757bd834662b412b0c77c2b045e024ed785a327d2887269ad97551664b66	2026-12-22 19:45:49.496633+00	20261221103859_add_expenditure	\N	\N	2026-12-22 19:45:48.987281+00	1
3f85ee78-9cd8-4886-99dc-434478ebe345	aaa65d5982e2e637570f15a0c7b231cb04df1489b7748e0b8bf712dc255ee8c4	2026-12-22 19:45:49.939942+00	20261222165713_add_opening_balance_and_movement_date	\N	\N	2026-12-22 19:45:49.6154+00	1
\.


--
-- TOC entry 4407 (class 2606 OID 16561)
-- Name: Asset Asset_pkey; Type: CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Asset"
    ADD CONSTRAINT "Asset_pkey" PRIMARY KEY (id);


--
-- TOC entry 4420 (class 2606 OID 16758)
-- Name: Assignment Assignment_pkey; Type: CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Assignment"
    ADD CONSTRAINT "Assignment_pkey" PRIMARY KEY (id);


--
-- TOC entry 4404 (class 2606 OID 16546)
-- Name: Base Base_pkey; Type: CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Base"
    ADD CONSTRAINT "Base_pkey" PRIMARY KEY (id);


--
-- TOC entry 4423 (class 2606 OID 16793)
-- Name: Expenditure Expenditure_pkey; Type: CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Expenditure"
    ADD CONSTRAINT "Expenditure_pkey" PRIMARY KEY (id);


--
-- TOC entry 4410 (class 2606 OID 16578)
-- Name: Inventory Inventory_pkey; Type: CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Inventory"
    ADD CONSTRAINT "Inventory_pkey" PRIMARY KEY (id);


--
-- TOC entry 4412 (class 2606 OID 16618)
-- Name: Purchase Purchase_pkey; Type: CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Purchase"
    ADD CONSTRAINT "Purchase_pkey" PRIMARY KEY (id);


--
-- TOC entry 4415 (class 2606 OID 16663)
-- Name: StockMovement StockMovement_pkey; Type: CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."StockMovement"
    ADD CONSTRAINT "StockMovement_pkey" PRIMARY KEY (id);


--
-- TOC entry 4417 (class 2606 OID 16706)
-- Name: Transfer Transfer_pkey; Type: CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Transfer"
    ADD CONSTRAINT "Transfer_pkey" PRIMARY KEY (id);


--
-- TOC entry 4401 (class 2606 OID 16532)
-- Name: User User_pkey; Type: CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."User"
    ADD CONSTRAINT "User_pkey" PRIMARY KEY (id);


--
-- TOC entry 4398 (class 2606 OID 16509)
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- TOC entry 4405 (class 1259 OID 16581)
-- Name: Asset_assetCode_key; Type: INDEX; Schema: public; Owner: avnadmin
--

CREATE UNIQUE INDEX "Asset_assetCode_key" ON public."Asset" USING btree ("assetCode");


--
-- TOC entry 4421 (class 1259 OID 16759)
-- Name: Assignment_referenceNumber_key; Type: INDEX; Schema: public; Owner: avnadmin
--

CREATE UNIQUE INDEX "Assignment_referenceNumber_key" ON public."Assignment" USING btree ("referenceNumber");


--
-- TOC entry 4402 (class 1259 OID 16580)
-- Name: Base_code_key; Type: INDEX; Schema: public; Owner: avnadmin
--

CREATE UNIQUE INDEX "Base_code_key" ON public."Base" USING btree (code);


--
-- TOC entry 4424 (class 1259 OID 16794)
-- Name: Expenditure_referenceNumber_key; Type: INDEX; Schema: public; Owner: avnadmin
--

CREATE UNIQUE INDEX "Expenditure_referenceNumber_key" ON public."Expenditure" USING btree ("referenceNumber");


--
-- TOC entry 4408 (class 1259 OID 16582)
-- Name: Inventory_baseId_assetId_key; Type: INDEX; Schema: public; Owner: avnadmin
--

CREATE UNIQUE INDEX "Inventory_baseId_assetId_key" ON public."Inventory" USING btree ("baseId", "assetId");


--
-- TOC entry 4413 (class 1259 OID 16619)
-- Name: Purchase_referenceNumber_key; Type: INDEX; Schema: public; Owner: avnadmin
--

CREATE UNIQUE INDEX "Purchase_referenceNumber_key" ON public."Purchase" USING btree ("referenceNumber");


--
-- TOC entry 4418 (class 1259 OID 16707)
-- Name: Transfer_referenceNumber_key; Type: INDEX; Schema: public; Owner: avnadmin
--

CREATE UNIQUE INDEX "Transfer_referenceNumber_key" ON public."Transfer" USING btree ("referenceNumber");


--
-- TOC entry 4399 (class 1259 OID 16579)
-- Name: User_email_key; Type: INDEX; Schema: public; Owner: avnadmin
--

CREATE UNIQUE INDEX "User_email_key" ON public."User" USING btree (email);


--
-- TOC entry 4438 (class 2606 OID 16765)
-- Name: Assignment Assignment_assetId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Assignment"
    ADD CONSTRAINT "Assignment_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES public."Asset"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4439 (class 2606 OID 16770)
-- Name: Assignment Assignment_assignedById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Assignment"
    ADD CONSTRAINT "Assignment_assignedById_fkey" FOREIGN KEY ("assignedById") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4440 (class 2606 OID 16760)
-- Name: Assignment Assignment_baseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Assignment"
    ADD CONSTRAINT "Assignment_baseId_fkey" FOREIGN KEY ("baseId") REFERENCES public."Base"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4441 (class 2606 OID 16800)
-- Name: Expenditure Expenditure_assetId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Expenditure"
    ADD CONSTRAINT "Expenditure_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES public."Asset"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4442 (class 2606 OID 16795)
-- Name: Expenditure Expenditure_baseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Expenditure"
    ADD CONSTRAINT "Expenditure_baseId_fkey" FOREIGN KEY ("baseId") REFERENCES public."Base"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4443 (class 2606 OID 16805)
-- Name: Expenditure Expenditure_recordedById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Expenditure"
    ADD CONSTRAINT "Expenditure_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4426 (class 2606 OID 16593)
-- Name: Inventory Inventory_assetId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Inventory"
    ADD CONSTRAINT "Inventory_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES public."Asset"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4427 (class 2606 OID 16588)
-- Name: Inventory Inventory_baseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Inventory"
    ADD CONSTRAINT "Inventory_baseId_fkey" FOREIGN KEY ("baseId") REFERENCES public."Base"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4428 (class 2606 OID 16625)
-- Name: Purchase Purchase_assetId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Purchase"
    ADD CONSTRAINT "Purchase_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES public."Asset"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4429 (class 2606 OID 16620)
-- Name: Purchase Purchase_baseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Purchase"
    ADD CONSTRAINT "Purchase_baseId_fkey" FOREIGN KEY ("baseId") REFERENCES public."Base"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4430 (class 2606 OID 16630)
-- Name: Purchase Purchase_recordedById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Purchase"
    ADD CONSTRAINT "Purchase_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4431 (class 2606 OID 16674)
-- Name: StockMovement StockMovement_assetId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."StockMovement"
    ADD CONSTRAINT "StockMovement_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES public."Asset"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4432 (class 2606 OID 16669)
-- Name: StockMovement StockMovement_baseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."StockMovement"
    ADD CONSTRAINT "StockMovement_baseId_fkey" FOREIGN KEY ("baseId") REFERENCES public."Base"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4433 (class 2606 OID 16664)
-- Name: StockMovement StockMovement_recordedById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."StockMovement"
    ADD CONSTRAINT "StockMovement_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4434 (class 2606 OID 16718)
-- Name: Transfer Transfer_assetId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Transfer"
    ADD CONSTRAINT "Transfer_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES public."Asset"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4435 (class 2606 OID 16713)
-- Name: Transfer Transfer_destinationBaseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Transfer"
    ADD CONSTRAINT "Transfer_destinationBaseId_fkey" FOREIGN KEY ("destinationBaseId") REFERENCES public."Base"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4436 (class 2606 OID 16723)
-- Name: Transfer Transfer_initiatedById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Transfer"
    ADD CONSTRAINT "Transfer_initiatedById_fkey" FOREIGN KEY ("initiatedById") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4437 (class 2606 OID 16708)
-- Name: Transfer Transfer_sourceBaseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."Transfer"
    ADD CONSTRAINT "Transfer_sourceBaseId_fkey" FOREIGN KEY ("sourceBaseId") REFERENCES public."Base"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 4425 (class 2606 OID 16583)
-- Name: User User_baseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: avnadmin
--

ALTER TABLE ONLY public."User"
    ADD CONSTRAINT "User_baseId_fkey" FOREIGN KEY ("baseId") REFERENCES public."Base"(id) ON UPDATE CASCADE ON DELETE SET NULL;


-- Completed on 2026-12-23 15:40:17

--
-- PostgreSQL database dump complete
--

\unrestrict o8suxHZj80cR8o5PFLnZfoF6KO2LXPt4MRo5a8bePleTAa0lUWwxQIdD4tmA7SP

