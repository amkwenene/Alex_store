--
-- PostgreSQL database dump
--

\restrict zO6xMYKmdfgsoiNYqFh3tinum40ebY9MNgAeSrd2woJsLVSeT5uRClkaky0BCqY

-- Dumped from database version 16.16
-- Dumped by pg_dump version 16.16

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.wishlist_items DROP CONSTRAINT IF EXISTS wishlist_items_product_id_fkey;
ALTER TABLE IF EXISTS ONLY public.wishlist_items DROP CONSTRAINT IF EXISTS wishlist_items_customer_id_fkey;
ALTER TABLE IF EXISTS ONLY public.shipments DROP CONSTRAINT IF EXISTS shipments_order_id_fkey;
ALTER TABLE IF EXISTS ONLY public.reviews DROP CONSTRAINT IF EXISTS reviews_product_id_fkey;
ALTER TABLE IF EXISTS ONLY public.reviews DROP CONSTRAINT IF EXISTS reviews_customer_id_fkey;
ALTER TABLE IF EXISTS ONLY public.products DROP CONSTRAINT IF EXISTS products_category_id_fkey;
ALTER TABLE IF EXISTS ONLY public.payments DROP CONSTRAINT IF EXISTS payments_order_id_fkey;
ALTER TABLE IF EXISTS ONLY public.orders DROP CONSTRAINT IF EXISTS orders_shipping_address_id_fkey;
ALTER TABLE IF EXISTS ONLY public.orders DROP CONSTRAINT IF EXISTS orders_customer_id_fkey;
ALTER TABLE IF EXISTS ONLY public.orders DROP CONSTRAINT IF EXISTS orders_coupon_id_fkey;
ALTER TABLE IF EXISTS ONLY public.order_items DROP CONSTRAINT IF EXISTS order_items_product_id_fkey;
ALTER TABLE IF EXISTS ONLY public.order_items DROP CONSTRAINT IF EXISTS order_items_order_id_fkey;
ALTER TABLE IF EXISTS ONLY public.inventory DROP CONSTRAINT IF EXISTS inventory_product_id_fkey;
ALTER TABLE IF EXISTS ONLY public.customers DROP CONSTRAINT IF EXISTS customers_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.categories DROP CONSTRAINT IF EXISTS categories_parent_id_fkey;
ALTER TABLE IF EXISTS ONLY public.carts DROP CONSTRAINT IF EXISTS carts_customer_id_fkey;
ALTER TABLE IF EXISTS ONLY public.cart_items DROP CONSTRAINT IF EXISTS cart_items_product_id_fkey;
ALTER TABLE IF EXISTS ONLY public.cart_items DROP CONSTRAINT IF EXISTS cart_items_cart_id_fkey;
ALTER TABLE IF EXISTS ONLY public.addresses DROP CONSTRAINT IF EXISTS addresses_customer_id_fkey;
DROP INDEX IF EXISTS public.ux_carts_one_active;
DROP INDEX IF EXISTS public.ix_wishlist_product;
DROP INDEX IF EXISTS public.ix_shipments_order;
DROP INDEX IF EXISTS public.ix_reviews_product;
DROP INDEX IF EXISTS public.ix_products_category;
DROP INDEX IF EXISTS public.ix_payments_order;
DROP INDEX IF EXISTS public.ix_orders_status;
DROP INDEX IF EXISTS public.ix_orders_customer;
DROP INDEX IF EXISTS public.ix_orders_coupon;
DROP INDEX IF EXISTS public.ix_order_items_product;
DROP INDEX IF EXISTS public.ix_order_items_order;
DROP INDEX IF EXISTS public.ix_inventory_product;
DROP INDEX IF EXISTS public.ix_customers_user;
DROP INDEX IF EXISTS public.ix_categories_parent;
DROP INDEX IF EXISTS public.ix_carts_customer;
DROP INDEX IF EXISTS public.ix_cart_items_product;
DROP INDEX IF EXISTS public.ix_addresses_customer;
DROP INDEX IF EXISTS public.flyway_schema_history_s_idx;
ALTER TABLE IF EXISTS ONLY public.wishlist_items DROP CONSTRAINT IF EXISTS wishlist_items_pkey;
ALTER TABLE IF EXISTS ONLY public.wishlist_items DROP CONSTRAINT IF EXISTS ux_wishlist_item;
ALTER TABLE IF EXISTS ONLY public.reviews DROP CONSTRAINT IF EXISTS ux_review_customer_product;
ALTER TABLE IF EXISTS ONLY public.cart_items DROP CONSTRAINT IF EXISTS ux_cart_item;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_email_key;
ALTER TABLE IF EXISTS ONLY public.shipments DROP CONSTRAINT IF EXISTS shipments_pkey;
ALTER TABLE IF EXISTS ONLY public.reviews DROP CONSTRAINT IF EXISTS reviews_pkey;
ALTER TABLE IF EXISTS ONLY public.products DROP CONSTRAINT IF EXISTS products_slug_key;
ALTER TABLE IF EXISTS ONLY public.products DROP CONSTRAINT IF EXISTS products_pkey;
ALTER TABLE IF EXISTS ONLY public.payments DROP CONSTRAINT IF EXISTS payments_transaction_id_key;
ALTER TABLE IF EXISTS ONLY public.payments DROP CONSTRAINT IF EXISTS payments_pkey;
ALTER TABLE IF EXISTS ONLY public.orders DROP CONSTRAINT IF EXISTS orders_pkey;
ALTER TABLE IF EXISTS ONLY public.orders DROP CONSTRAINT IF EXISTS orders_order_number_key;
ALTER TABLE IF EXISTS ONLY public.order_items DROP CONSTRAINT IF EXISTS order_items_pkey;
ALTER TABLE IF EXISTS ONLY public.inventory DROP CONSTRAINT IF EXISTS inventory_sku_key;
ALTER TABLE IF EXISTS ONLY public.inventory DROP CONSTRAINT IF EXISTS inventory_product_id_key;
ALTER TABLE IF EXISTS ONLY public.inventory DROP CONSTRAINT IF EXISTS inventory_pkey;
ALTER TABLE IF EXISTS ONLY public.flyway_schema_history DROP CONSTRAINT IF EXISTS flyway_schema_history_pk;
ALTER TABLE IF EXISTS ONLY public.customers DROP CONSTRAINT IF EXISTS customers_user_id_key;
ALTER TABLE IF EXISTS ONLY public.customers DROP CONSTRAINT IF EXISTS customers_pkey;
ALTER TABLE IF EXISTS ONLY public.coupons DROP CONSTRAINT IF EXISTS coupons_pkey;
ALTER TABLE IF EXISTS ONLY public.coupons DROP CONSTRAINT IF EXISTS coupons_code_key;
ALTER TABLE IF EXISTS ONLY public.categories DROP CONSTRAINT IF EXISTS categories_slug_key;
ALTER TABLE IF EXISTS ONLY public.categories DROP CONSTRAINT IF EXISTS categories_pkey;
ALTER TABLE IF EXISTS ONLY public.carts DROP CONSTRAINT IF EXISTS carts_pkey;
ALTER TABLE IF EXISTS ONLY public.cart_items DROP CONSTRAINT IF EXISTS cart_items_pkey;
ALTER TABLE IF EXISTS ONLY public.addresses DROP CONSTRAINT IF EXISTS addresses_pkey;
ALTER TABLE IF EXISTS public.wishlist_items ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.users ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.shipments ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.reviews ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.products ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.payments ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.orders ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.order_items ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.inventory ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.customers ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.coupons ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.categories ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.carts ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.cart_items ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.addresses ALTER COLUMN id DROP DEFAULT;
DROP SEQUENCE IF EXISTS public.wishlist_items_id_seq;
DROP TABLE IF EXISTS public.wishlist_items;
DROP SEQUENCE IF EXISTS public.users_id_seq;
DROP TABLE IF EXISTS public.users;
DROP SEQUENCE IF EXISTS public.shipments_id_seq;
DROP TABLE IF EXISTS public.shipments;
DROP SEQUENCE IF EXISTS public.reviews_id_seq;
DROP TABLE IF EXISTS public.reviews;
DROP SEQUENCE IF EXISTS public.products_id_seq;
DROP TABLE IF EXISTS public.products;
DROP SEQUENCE IF EXISTS public.payments_id_seq;
DROP TABLE IF EXISTS public.payments;
DROP SEQUENCE IF EXISTS public.orders_id_seq;
DROP TABLE IF EXISTS public.orders;
DROP SEQUENCE IF EXISTS public.order_items_id_seq;
DROP TABLE IF EXISTS public.order_items;
DROP SEQUENCE IF EXISTS public.inventory_id_seq;
DROP TABLE IF EXISTS public.inventory;
DROP TABLE IF EXISTS public.flyway_schema_history;
DROP SEQUENCE IF EXISTS public.customers_id_seq;
DROP TABLE IF EXISTS public.customers;
DROP SEQUENCE IF EXISTS public.coupons_id_seq;
DROP TABLE IF EXISTS public.coupons;
DROP SEQUENCE IF EXISTS public.categories_id_seq;
DROP TABLE IF EXISTS public.categories;
DROP SEQUENCE IF EXISTS public.carts_id_seq;
DROP TABLE IF EXISTS public.carts;
DROP SEQUENCE IF EXISTS public.cart_items_id_seq;
DROP TABLE IF EXISTS public.cart_items;
DROP SEQUENCE IF EXISTS public.addresses_id_seq;
DROP TABLE IF EXISTS public.addresses;
SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: addresses; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.addresses (
    id bigint NOT NULL,
    customer_id bigint NOT NULL,
    label character varying(40) NOT NULL,
    line1 character varying(180) NOT NULL,
    line2 character varying(180),
    city character varying(80) NOT NULL,
    province character varying(30) NOT NULL,
    postal_code character varying(10) NOT NULL,
    country character varying(60) DEFAULT 'South Africa'::character varying NOT NULL,
    is_default boolean DEFAULT false NOT NULL
);


--
-- Name: addresses_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.addresses_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: addresses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.addresses_id_seq OWNED BY public.addresses.id;


--
-- Name: cart_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cart_items (
    id bigint NOT NULL,
    cart_id bigint NOT NULL,
    product_id bigint NOT NULL,
    quantity integer NOT NULL
);


--
-- Name: cart_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.cart_items_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: cart_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.cart_items_id_seq OWNED BY public.cart_items.id;


--
-- Name: carts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.carts (
    id bigint NOT NULL,
    customer_id bigint NOT NULL,
    status character varying(20) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: carts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.carts_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: carts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.carts_id_seq OWNED BY public.carts.id;


--
-- Name: categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.categories (
    id bigint NOT NULL,
    name character varying(80) NOT NULL,
    slug character varying(100) NOT NULL,
    parent_id bigint,
    image_url character varying(500),
    sort_order integer DEFAULT 0 NOT NULL
);


--
-- Name: categories_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.categories_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.categories_id_seq OWNED BY public.categories.id;


--
-- Name: coupons; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.coupons (
    id bigint NOT NULL,
    code character varying(40) NOT NULL,
    type character varying(20) NOT NULL,
    value numeric(12,2) NOT NULL,
    min_order_total numeric(12,2) DEFAULT 0 NOT NULL,
    max_uses integer DEFAULT 1000 NOT NULL,
    used_count integer DEFAULT 0 NOT NULL,
    starts_at timestamp with time zone NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    active boolean DEFAULT true NOT NULL
);


--
-- Name: coupons_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.coupons_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: coupons_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.coupons_id_seq OWNED BY public.coupons.id;


--
-- Name: customers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.customers (
    id bigint NOT NULL,
    user_id bigint NOT NULL,
    first_name character varying(80) NOT NULL,
    last_name character varying(80) NOT NULL,
    phone character varying(20),
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: customers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.customers_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: customers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.customers_id_seq OWNED BY public.customers.id;


--
-- Name: flyway_schema_history; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.flyway_schema_history (
    installed_rank integer NOT NULL,
    version character varying(50),
    description character varying(200) NOT NULL,
    type character varying(20) NOT NULL,
    script character varying(1000) NOT NULL,
    checksum integer,
    installed_by character varying(100) NOT NULL,
    installed_on timestamp without time zone DEFAULT now() NOT NULL,
    execution_time integer NOT NULL,
    success boolean NOT NULL
);


--
-- Name: inventory; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inventory (
    id bigint NOT NULL,
    product_id bigint NOT NULL,
    sku character varying(40) NOT NULL,
    quantity integer DEFAULT 0 NOT NULL,
    reserved_quantity integer DEFAULT 0 NOT NULL,
    low_stock_threshold integer DEFAULT 10 NOT NULL
);


--
-- Name: inventory_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.inventory_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: inventory_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.inventory_id_seq OWNED BY public.inventory.id;


--
-- Name: order_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_items (
    id bigint NOT NULL,
    order_id bigint NOT NULL,
    product_id bigint,
    product_name character varying(180) NOT NULL,
    image_url character varying(500),
    unit_price numeric(12,2) NOT NULL,
    quantity integer NOT NULL,
    line_total numeric(12,2) NOT NULL
);


--
-- Name: order_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.order_items_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: order_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.order_items_id_seq OWNED BY public.order_items.id;


--
-- Name: orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orders (
    id bigint NOT NULL,
    order_number character varying(30) NOT NULL,
    customer_id bigint NOT NULL,
    coupon_id bigint,
    shipping_address_id bigint,
    status character varying(25) NOT NULL,
    subtotal numeric(12,2) NOT NULL,
    discount numeric(12,2) DEFAULT 0 NOT NULL,
    delivery_fee numeric(12,2) DEFAULT 0 NOT NULL,
    vat_included numeric(12,2) DEFAULT 0 NOT NULL,
    total numeric(12,2) NOT NULL,
    ship_first_name character varying(80) NOT NULL,
    ship_last_name character varying(80) NOT NULL,
    ship_phone character varying(20),
    ship_line1 character varying(180) NOT NULL,
    ship_line2 character varying(180),
    ship_city character varying(80) NOT NULL,
    ship_province character varying(30) NOT NULL,
    ship_postal_code character varying(10) NOT NULL,
    placed_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: orders_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.orders_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.orders_id_seq OWNED BY public.orders.id;


--
-- Name: payments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payments (
    id bigint NOT NULL,
    order_id bigint NOT NULL,
    provider character varying(20) NOT NULL,
    transaction_id character varying(80),
    amount numeric(12,2) NOT NULL,
    status character varying(20) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    paid_at timestamp with time zone
);


--
-- Name: payments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payments_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payments_id_seq OWNED BY public.payments.id;


--
-- Name: products; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.products (
    id bigint NOT NULL,
    category_id bigint NOT NULL,
    name character varying(180) NOT NULL,
    slug character varying(200) NOT NULL,
    description character varying(4000),
    price numeric(12,2) NOT NULL,
    compare_at_price numeric(12,2),
    image_url character varying(500),
    brand character varying(80),
    active boolean DEFAULT true NOT NULL,
    rating_avg numeric(3,2) DEFAULT 0 NOT NULL,
    rating_count integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: products_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.products_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: products_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.products_id_seq OWNED BY public.products.id;


--
-- Name: reviews; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reviews (
    id bigint NOT NULL,
    customer_id bigint NOT NULL,
    product_id bigint NOT NULL,
    rating integer NOT NULL,
    title character varying(120),
    body character varying(2000),
    verified_purchase boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT reviews_rating_check CHECK (((rating >= 1) AND (rating <= 5)))
);


--
-- Name: reviews_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.reviews_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: reviews_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.reviews_id_seq OWNED BY public.reviews.id;


--
-- Name: shipments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.shipments (
    id bigint NOT NULL,
    order_id bigint NOT NULL,
    carrier character varying(80) NOT NULL,
    tracking_number character varying(80) NOT NULL,
    status character varying(20) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    shipped_at timestamp with time zone,
    delivered_at timestamp with time zone
);


--
-- Name: shipments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.shipments_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: shipments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.shipments_id_seq OWNED BY public.shipments.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id bigint NOT NULL,
    email character varying(180) NOT NULL,
    password_hash character varying(100) NOT NULL,
    role character varying(20) NOT NULL,
    enabled boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: wishlist_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wishlist_items (
    id bigint NOT NULL,
    customer_id bigint NOT NULL,
    product_id bigint NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: wishlist_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.wishlist_items_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: wishlist_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.wishlist_items_id_seq OWNED BY public.wishlist_items.id;


--
-- Name: addresses id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.addresses ALTER COLUMN id SET DEFAULT nextval('public.addresses_id_seq'::regclass);


--
-- Name: cart_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items ALTER COLUMN id SET DEFAULT nextval('public.cart_items_id_seq'::regclass);


--
-- Name: carts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.carts ALTER COLUMN id SET DEFAULT nextval('public.carts_id_seq'::regclass);


--
-- Name: categories id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories ALTER COLUMN id SET DEFAULT nextval('public.categories_id_seq'::regclass);


--
-- Name: coupons id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coupons ALTER COLUMN id SET DEFAULT nextval('public.coupons_id_seq'::regclass);


--
-- Name: customers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customers ALTER COLUMN id SET DEFAULT nextval('public.customers_id_seq'::regclass);


--
-- Name: inventory id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory ALTER COLUMN id SET DEFAULT nextval('public.inventory_id_seq'::regclass);


--
-- Name: order_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items ALTER COLUMN id SET DEFAULT nextval('public.order_items_id_seq'::regclass);


--
-- Name: orders id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders ALTER COLUMN id SET DEFAULT nextval('public.orders_id_seq'::regclass);


--
-- Name: payments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments ALTER COLUMN id SET DEFAULT nextval('public.payments_id_seq'::regclass);


--
-- Name: products id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products ALTER COLUMN id SET DEFAULT nextval('public.products_id_seq'::regclass);


--
-- Name: reviews id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews ALTER COLUMN id SET DEFAULT nextval('public.reviews_id_seq'::regclass);


--
-- Name: shipments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipments ALTER COLUMN id SET DEFAULT nextval('public.shipments_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: wishlist_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlist_items ALTER COLUMN id SET DEFAULT nextval('public.wishlist_items_id_seq'::regclass);


--
-- Data for Name: addresses; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.addresses (id, customer_id, label, line1, line2, city, province, postal_code, country, is_default) FROM stdin;
1	2	Home	12 Rosebank Road	Parkwood	Johannesburg	GAUTENG	2196	South Africa	t
2	3	Home	8 Florida Road	Morningside	Durban	KWAZULU_NATAL	4001	South Africa	t
3	4	Home	21 Kloof Street	Gardens	Cape Town	WESTERN_CAPE	8001	South Africa	t
4	5	Home	Cnr R550 & K91	Alberton	Alberton	GAUTENG	1450	South Africa	t
\.


--
-- Data for Name: cart_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.cart_items (id, cart_id, product_id, quantity) FROM stdin;
1	5	6	1
2	2	3	1
\.


--
-- Data for Name: carts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.carts (id, customer_id, status, created_at, updated_at) FROM stdin;
1	1	ACTIVE	2026-12-09 09:35:59.069826+02	2026-12-09 09:35:59.069826+02
3	3	ACTIVE	2026-12-09 09:35:59.08568+02	2026-12-09 09:35:59.08568+02
4	4	ACTIVE	2026-12-09 09:35:59.092802+02	2026-12-09 09:35:59.092802+02
5	5	CONVERTED	2026-12-09 09:40:25.344322+02	2026-12-09 09:41:20.191467+02
6	5	ACTIVE	2026-12-09 09:41:20.205514+02	2026-12-09 09:41:20.205514+02
2	2	CONVERTED	2026-12-09 09:35:59.079682+02	2026-12-09 09:46:33.811778+02
7	2	ACTIVE	2026-12-09 09:46:33.830294+02	2026-12-09 09:46:33.830294+02
\.


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.categories (id, name, slug, parent_id, image_url, sort_order) FROM stdin;
1	Electronics	electronics	\N	https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=400&h=400&q=80	1
2	Computers	computers	\N	https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=400&h=400&q=80	2
3	Cellphones	cellphones	\N	https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=400&h=400&q=80	3
4	Home & Kitchen	home-kitchen	\N	https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=400&h=400&q=80	4
5	Fashion	fashion	\N	https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=400&h=400&q=80	5
6	Beauty	beauty	\N	https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=400&h=400&q=80	6
7	Gaming	gaming	\N	https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=400&h=400&q=80	7
8	Groceries	groceries	\N	https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&h=400&q=80	8
\.


--
-- Data for Name: coupons; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.coupons (id, code, type, value, min_order_total, max_uses, used_count, starts_at, expires_at, active) FROM stdin;
2	SAVE100	FIXED	100.00	800.00	200	0	2026-11-29 09:35:59.105268+02	2027-03-09 09:35:59.105268+02	t
1	WELCOME10	PERCENT	10.00	500.00	500	1	2026-11-09 09:35:59.09685+02	2027-06-07 09:35:59.09685+02	t
\.


--
-- Data for Name: customers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.customers (id, user_id, first_name, last_name, phone, created_at) FROM stdin;
1	1	Alex	Admin	+27 82 000 0000	2026-12-09 09:35:58.252419+02
2	2	Thandi	Mokoena	+27 82 555 0142	2026-12-09 09:35:58.515014+02
3	3	Sipho	Dlamini	+27 83 221 8890	2026-12-09 09:35:58.785198+02
4	4	Lisa	van der Merwe	+27 84 771 3092	2026-12-09 09:35:59.053657+02
5	5	Alex	Kwenene	0826333898	2026-12-09 09:40:25.344322+02
\.


--
-- Data for Name: flyway_schema_history; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.flyway_schema_history (installed_rank, version, description, type, script, checksum, installed_by, installed_on, execution_time, success) FROM stdin;
1	1	schema	SQL	V1__schema.sql	-73568121	postgres	2026-12-09 09:35:40.821907	272	t
\.


--
-- Data for Name: inventory; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.inventory (id, product_id, sku, quantity, reserved_quantity, low_stock_threshold) FROM stdin;
1	1	ELE-001	24	0	5
4	4	ELE-004	0	0	10
5	5	COM-001	18	0	5
7	7	COM-003	3	0	10
8	8	COM-004	45	0	10
9	9	CEL-001	30	0	5
10	10	CEL-002	12	0	5
11	11	CEL-003	75	0	15
14	14	HOM-002	6	0	10
15	15	HOM-003	25	0	5
16	16	HOM-004	14	0	5
18	18	FAS-002	20	0	8
19	19	FAS-003	150	0	25
20	20	FAS-004	0	0	10
21	21	BEA-001	35	0	10
22	22	BEA-002	9	0	10
23	23	BEA-003	22	0	5
24	24	BEA-004	48	0	10
25	25	GAM-001	65	0	15
26	26	GAM-002	4	0	10
27	27	GAM-003	16	0	3
28	28	GAM-004	11	0	5
29	29	GRO-001	300	0	50
31	31	GRO-003	90	0	20
32	32	GRO-004	7	0	15
2	2	ELE-002	59	0	10
12	12	CEL-004	198	0	30
13	13	HOM-001	39	0	8
30	30	GRO-002	178	0	40
17	17	FAS-001	54	0	10
6	6	COM-002	119	0	20
3	3	ELE-003	7	0	10
\.


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.order_items (id, order_id, product_id, product_name, image_url, unit_price, quantity, line_total) FROM stdin;
1	1	2	Noise-Cancelling Headphones	https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&h=700&q=80	2499.00	1	2499.00
2	1	12	20W Fast Charger	https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=700&h=700&q=80	399.00	2	798.00
3	2	13	5.5L Air Fryer	https://images.unsplash.com/photo-1621955293419-2655068eee84?auto=format&fit=crop&w=700&h=700&q=80	1899.00	1	1899.00
4	2	30	Instant Coffee 200g	https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=700&h=700&q=80	89.99	2	179.98
5	3	17	Men's Running Shoes	https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&h=700&q=80	1299.00	1	1299.00
6	4	25	Wireless Gaming Controller	https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=700&h=700&q=80	1199.00	1	1199.00
7	5	6	Wireless Mouse	https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=700&h=700&q=80	349.00	1	349.00
8	6	3	Portable Bluetooth Speaker	https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=700&h=700&q=80	899.00	1	899.00
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.orders (id, order_number, customer_id, coupon_id, shipping_address_id, status, subtotal, discount, delivery_fee, vat_included, total, ship_first_name, ship_last_name, ship_phone, ship_line1, ship_line2, ship_city, ship_province, ship_postal_code, placed_at) FROM stdin;
1	AS-DEMO-1000	2	1	1	DELIVERED	3297.00	329.70	0.00	387.04	2967.30	Thandi	Mokoena	+27 82 555 0142	12 Rosebank Road	Parkwood	Johannesburg	GAUTENG	2196	2026-11-14 09:35:59.347572+02
2	AS-DEMO-1001	2	\N	1	SHIPPED	2078.98	0.00	0.00	271.17	2078.98	Thandi	Mokoena	+27 82 555 0142	12 Rosebank Road	Parkwood	Johannesburg	GAUTENG	2196	2026-12-03 09:35:59.442519+02
3	AS-DEMO-1002	2	\N	1	PAID	1299.00	0.00	0.00	169.43	1299.00	Thandi	Mokoena	+27 82 555 0142	12 Rosebank Road	Parkwood	Johannesburg	GAUTENG	2196	2026-12-08 09:35:59.475082+02
4	AS-DEMO-1003	3	\N	2	PENDING_PAYMENT	1199.00	0.00	0.00	156.39	1199.00	Sipho	Dlamini	+27 83 221 8890	8 Florida Road	Morningside	Durban	KWAZULU_NATAL	4001	2026-12-09 09:35:59.491756+02
5	AS-261209-7541CE	5	\N	4	PAID	349.00	0.00	65.00	54.00	414.00	Alex	Kwenene	0826333898	Cnr R550 & K91	Alberton	Alberton	GAUTENG	1450	2026-12-09 09:41:20.073628+02
6	AS-261209-9C62A1	2	\N	1	DELIVERED	899.00	0.00	0.00	117.26	899.00	Thandi	Mokoena	+27 82 555 0142	12 Rosebank Road	Parkwood	Johannesburg	GAUTENG	2196	2026-12-09 09:46:33.749595+02
\.


--
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.payments (id, order_id, provider, transaction_id, amount, status, created_at, paid_at) FROM stdin;
1	1	CARD	SIM-DEMO-AS-DEMO-1000	2967.30	SUCCEEDED	2026-11-14 09:35:59.347572+02	2026-11-14 09:37:59.347572+02
2	2	CARD	SIM-DEMO-AS-DEMO-1001	2078.98	SUCCEEDED	2026-12-03 09:35:59.442519+02	2026-12-03 09:37:59.442519+02
3	3	CARD	SIM-DEMO-AS-DEMO-1002	1299.00	SUCCEEDED	2026-12-08 09:35:59.475082+02	2026-12-08 09:37:59.475082+02
4	4	CARD	\N	1199.00	PENDING	2026-12-09 09:35:59.491756+02	\N
5	5	CARD	SIM-654669CEE3504893	414.00	SUCCEEDED	2026-12-09 09:41:20.079236+02	2026-12-09 09:41:20.191467+02
6	6	CARD	SIM-CF702B5044454442	899.00	SUCCEEDED	2026-12-09 09:46:33.761288+02	2026-12-09 09:46:33.811778+02
\.


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.products (id, category_id, name, slug, description, price, compare_at_price, image_url, brand, active, rating_avg, rating_count, created_at) FROM stdin;
1	1	55" 4K Smart TV	55-inch-4k-smart-tv	55" 4K Smart TV by Samsung. A customer favourite in our electronics range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	8999.00	10999.00	https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=700&h=700&q=80	Samsung	t	0.00	0	2026-12-09 09:35:57.749939+02
3	1	Portable Bluetooth Speaker	portable-bluetooth-speaker	Portable Bluetooth Speaker by JBL. A customer favourite in our electronics range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	899.00	\N	https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=700&h=700&q=80	JBL	t	0.00	0	2026-12-09 09:35:57.784538+02
4	1	10 000mAh Power Bank	10000mah-power-bank	10 000mAh Power Bank by Anker. A customer favourite in our electronics range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	449.00	\N	https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=700&h=700&q=80	Anker	t	0.00	0	2026-12-09 09:35:57.791068+02
6	2	Wireless Mouse	wireless-mouse	Wireless Mouse by Logitech. A customer favourite in our computers range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	349.00	\N	https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=700&h=700&q=80	Logitech	t	0.00	0	2026-12-09 09:35:57.800755+02
7	2	Mechanical Keyboard	mechanical-keyboard	Mechanical Keyboard by Redragon. A customer favourite in our computers range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	1299.00	\N	https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=700&h=700&q=80	Redragon	t	0.00	0	2026-12-09 09:35:57.809762+02
8	2	1TB NVMe SSD	1tb-nvme-ssd	1TB NVMe SSD by Crucial. A customer favourite in our computers range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	1799.00	\N	https://images.unsplash.com/photo-1661347560497-b8825f2ffb9c?auto=format&fit=crop&w=700&h=700&q=80	Crucial	t	0.00	0	2026-12-09 09:35:57.81356+02
9	3	128GB Smartphone	128gb-smartphone	128GB Smartphone by Samsung. A customer favourite in our cellphones range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	9499.00	11999.00	https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&h=700&q=80	Samsung	t	0.00	0	2026-12-09 09:35:57.81356+02
10	3	Smartwatch	smartwatch	Smartwatch by Huawei. A customer favourite in our cellphones range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	3299.00	\N	https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&h=700&q=80	Huawei	t	0.00	0	2026-12-09 09:35:57.823754+02
11	3	Bluetooth Earbuds	bluetooth-earbuds	Bluetooth Earbuds by Soundcore. A customer favourite in our cellphones range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	1199.00	\N	https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=700&h=700&q=80	Soundcore	t	0.00	0	2026-12-09 09:35:57.829243+02
14	4	Coffee Machine	coffee-machine	Coffee Machine by Nespresso. A customer favourite in our home kitchen range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	2799.00	\N	https://images.unsplash.com/photo-1496582490020-60c1344c64aa?auto=format&fit=crop&w=700&h=700&q=80	Nespresso	t	0.00	0	2026-12-09 09:35:57.853756+02
15	4	12-Piece Cookware Set	12-piece-cookware-set	12-Piece Cookware Set by Le Creuset. A customer favourite in our home kitchen range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	1499.00	\N	https://images.unsplash.com/photo-1584990347193-6bebebfeaeee?auto=format&fit=crop&w=700&h=700&q=80	Le Creuset	t	0.00	0	2026-12-09 09:35:57.859039+02
16	4	Vacuum Cleaner	vacuum-cleaner	Vacuum Cleaner by Bosch. A customer favourite in our home kitchen range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	2199.00	\N	https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=700&h=700&q=80	Bosch	t	0.00	0	2026-12-09 09:35:57.864611+02
18	5	Women's Denim Jacket	womens-denim-jacket	Women's Denim Jacket by Levi's. A customer favourite in our fashion range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	899.00	\N	https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=700&h=700&q=80	Levi's	t	0.00	0	2026-12-09 09:35:57.876975+02
19	5	Cotton T-Shirt 3-Pack	cotton-tshirt-3-pack	Cotton T-Shirt 3-Pack by H&M. A customer favourite in our fashion range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	399.00	\N	https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&h=700&q=80	H&M	t	0.00	0	2026-12-09 09:35:57.883601+02
20	5	Leather Wallet	leather-wallet	Leather Wallet by Fossil. A customer favourite in our fashion range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	549.00	\N	https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=700&h=700&q=80	Fossil	t	0.00	0	2026-12-09 09:35:57.892915+02
21	6	Skincare Gift Set	skincare-gift-set	Skincare Gift Set by Nivea. A customer favourite in our beauty range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	749.00	\N	https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=700&h=700&q=80	Nivea	t	0.00	0	2026-12-09 09:35:57.892915+02
22	6	Hair Dryer 2200W	hair-dryer-2200w	Hair Dryer 2200W by Philips. A customer favourite in our beauty range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	699.00	\N	https://images.unsplash.com/photo-1522338140262-f46f5913618a?auto=format&fit=crop&w=700&h=700&q=80	Philips	t	0.00	0	2026-12-09 09:35:57.903962+02
23	6	Electric Shaver	electric-shaver	Electric Shaver by Braun. A customer favourite in our beauty range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	1099.00	\N	https://images.unsplash.com/photo-1535980904816-5741c64232bf?auto=format&fit=crop&w=700&h=700&q=80	Braun	t	0.00	0	2026-12-09 09:35:57.908927+02
25	7	Wireless Gaming Controller	wireless-gaming-controller	Wireless Gaming Controller by Xbox. A customer favourite in our gaming range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	1199.00	\N	https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=700&h=700&q=80	Xbox	t	0.00	0	2026-12-09 09:35:57.916926+02
26	7	Gaming Headset	gaming-headset	Gaming Headset by Razer. A customer favourite in our gaming range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	899.00	\N	https://images.unsplash.com/photo-1599669454699-248893623440?auto=format&fit=crop&w=700&h=700&q=80	Razer	t	0.00	0	2026-12-09 09:35:57.925083+02
28	7	Gaming Chair	gaming-chair	Gaming Chair by DXRacer. A customer favourite in our gaming range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	3499.00	4499.00	https://images.unsplash.com/photo-1594501252356-79ebbbb10dd9?auto=format&fit=crop&w=700&h=700&q=80	DXRacer	t	0.00	0	2026-12-09 09:35:57.931292+02
30	8	Instant Coffee 200g	instant-coffee-200g	Instant Coffee 200g by Nescafé. A customer favourite in our groceries range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	89.99	\N	https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=700&h=700&q=80	Nescafé	t	0.00	0	2026-12-09 09:35:57.94434+02
31	8	Olive Oil 1L	olive-oil-1l	Olive Oil 1L by Willow Creek. A customer favourite in our groceries range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	149.99	\N	https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=700&h=700&q=80	Willow Creek	t	0.00	0	2026-12-09 09:35:57.951231+02
32	8	Chocolate Hamper	chocolate-hamper	Chocolate Hamper by Lindt. A customer favourite in our groceries range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	249.99	\N	https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=700&h=700&q=80	Lindt	t	0.00	0	2026-12-09 09:35:57.951231+02
2	1	Noise-Cancelling Headphones	noise-cancelling-headphones	Noise-Cancelling Headphones by Sony. A customer favourite in our electronics range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	2499.00	3299.00	https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&h=700&q=80	Sony	t	5.00	1	2026-12-09 09:35:57.773663+02
5	2	15.6" Core i5 Laptop	156-core-i5-laptop	15.6" Core i5 Laptop by Lenovo. A customer favourite in our computers range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	12999.00	15499.00	https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=700&h=700&q=80	Lenovo	t	5.00	1	2026-12-09 09:35:57.797605+02
12	3	20W Fast Charger	20w-fast-charger	20W Fast Charger by Anker. A customer favourite in our cellphones range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	399.00	\N	https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=700&h=700&q=80	Anker	t	4.00	1	2026-12-09 09:35:57.838177+02
13	4	5.5L Air Fryer	55l-air-fryer	5.5L Air Fryer by Philips. A customer favourite in our home kitchen range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	1899.00	2499.00	https://images.unsplash.com/photo-1621955293419-2655068eee84?auto=format&fit=crop&w=700&h=700&q=80	Philips	t	5.00	1	2026-12-09 09:35:57.845245+02
17	5	Men's Running Shoes	mens-running-shoes	Men's Running Shoes by Nike. A customer favourite in our fashion range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	1299.00	1699.00	https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&h=700&q=80	Nike	t	4.00	1	2026-12-09 09:35:57.870081+02
24	6	Perfume 100ml	perfume-100ml	Perfume 100ml by Chanel. A customer favourite in our beauty range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	1499.00	1899.00	https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=700&h=700&q=80	Chanel	t	5.00	1	2026-12-09 09:35:57.913898+02
27	7	27" 165Hz Monitor	27-inch-165hz-monitor	27" 165Hz Monitor by LG. A customer favourite in our gaming range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	4999.00	6299.00	https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=700&h=700&q=80	LG	t	4.00	1	2026-12-09 09:35:57.929646+02
29	8	Basmati Rice 5kg	basmati-rice-5kg	Basmati Rice 5kg by Tastic. A customer favourite in our groceries range, backed by a 12-month local warranty. Order today and we will deliver anywhere in South Africa in 2-5 business days. All prices include 15% VAT.	129.99	\N	https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=700&h=700&q=80	Tastic	t	4.00	1	2026-12-09 09:35:57.94078+02
\.


--
-- Data for Name: reviews; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.reviews (id, customer_id, product_id, rating, title, body, verified_purchase, created_at) FROM stdin;
1	2	2	5	Excellent noise cancellation	Wore these on a flight to Cape Town and the engine noise disappeared. Battery lasts the whole trip.	t	2026-12-04 09:35:59.505182+02
2	2	12	4	Small but quick	Charges my phone from 0 to 60% in about half an hour. Cable is a bit short.	t	2026-12-05 09:35:59.51646+02
3	3	5	5	Brilliant work laptop	Fast, quiet and the keyboard is comfortable. Handles my dev tools without breaking a sweat.	f	2026-12-04 09:35:59.51646+02
4	4	13	5	Changed my weeknights	Chips in 15 minutes with almost no oil. The basket is big enough for a family of four.	f	2026-12-04 09:35:59.51646+02
5	3	27	4	Sharp and smooth	165Hz makes a real difference in shooters. Stand is a little wobbly.	f	2026-12-05 09:35:59.523944+02
6	2	17	4	Comfortable for park runs	True to size and light on the feet. Grip is good on tar.	f	2026-12-05 09:35:59.526841+02
7	4	24	5	My new signature scent	Lasts a full day without being overpowering. Beautiful bottle too.	f	2026-12-04 09:35:59.530078+02
8	3	29	4	Good value bulk buy	Cooks fluffy and the 5kg bag lasts our household about a month.	f	2026-12-05 09:35:59.532059+02
\.


--
-- Data for Name: shipments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.shipments (id, order_id, carrier, tracking_number, status, created_at, shipped_at, delivered_at) FROM stdin;
1	1	The Courier Guy	TCG48219930	DELIVERED	2026-11-15 09:35:59.347572+02	2026-11-15 09:35:59.347572+02	2026-11-17 09:35:59.347572+02
2	2	Pargo	PRG99120455	SHIPPED	2026-12-04 09:35:59.442519+02	2026-12-04 09:35:59.442519+02	\N
3	6	The Courier Guy	AS-261209-9C62A1	DELIVERED	2026-12-09 09:48:35.810596+02	2026-12-09 09:48:35.810596+02	2026-12-09 09:48:44.133666+02
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, email, password_hash, role, enabled, created_at) FROM stdin;
1	admin@alexstore.co.za	$2a$10$WQp4Rj3bztd9ATW3ISduYuJvxNsVvuhHsg9Eji9GuhELvM1SNA8W6	ADMIN	t	2026-12-09 09:35:58.247421+02
2	demo@alexstore.co.za	$2a$10$gRUxq8qHnikYJXOGykeIsuFNe7A/QtYE4syPSN8BHW1eaxwnct2bS	CUSTOMER	t	2026-12-09 09:35:58.512533+02
3	sipho@example.co.za	$2a$10$VNQp866BwPPVUJ3WutJYCOqhh7jFeS9NKrx0TON4NiDTzVHEbRqnK	CUSTOMER	t	2026-12-09 09:35:58.772492+02
4	lisa@example.co.za	$2a$10$GP6gzTWNdgOwj8eLSiGxhePSZd/dPfxuilmmUCPhp2Lsy.Wk9t1jm	CUSTOMER	t	2026-12-09 09:35:59.053657+02
5	amkwenene@gmail.com	$2a$10$jYSq5R6a134oacodw.Wa4eBsE.oiSg4ZEiteFBcFlAhLEtP7QXkTe	CUSTOMER	t	2026-12-09 09:40:25.344322+02
\.


--
-- Data for Name: wishlist_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.wishlist_items (id, customer_id, product_id, created_at) FROM stdin;
\.


--
-- Name: addresses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.addresses_id_seq', 4, true);


--
-- Name: cart_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.cart_items_id_seq', 2, true);


--
-- Name: carts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.carts_id_seq', 7, true);


--
-- Name: categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.categories_id_seq', 8, true);


--
-- Name: coupons_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.coupons_id_seq', 2, true);


--
-- Name: customers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.customers_id_seq', 5, true);


--
-- Name: inventory_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.inventory_id_seq', 32, true);


--
-- Name: order_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.order_items_id_seq', 8, true);


--
-- Name: orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.orders_id_seq', 6, true);


--
-- Name: payments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.payments_id_seq', 6, true);


--
-- Name: products_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.products_id_seq', 32, true);


--
-- Name: reviews_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.reviews_id_seq', 8, true);


--
-- Name: shipments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.shipments_id_seq', 3, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 5, true);


--
-- Name: wishlist_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.wishlist_items_id_seq', 1, false);


--
-- Name: addresses addresses_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.addresses
    ADD CONSTRAINT addresses_pkey PRIMARY KEY (id);


--
-- Name: cart_items cart_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_pkey PRIMARY KEY (id);


--
-- Name: carts carts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.carts
    ADD CONSTRAINT carts_pkey PRIMARY KEY (id);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: categories categories_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_slug_key UNIQUE (slug);


--
-- Name: coupons coupons_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coupons
    ADD CONSTRAINT coupons_code_key UNIQUE (code);


--
-- Name: coupons coupons_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coupons
    ADD CONSTRAINT coupons_pkey PRIMARY KEY (id);


--
-- Name: customers customers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_pkey PRIMARY KEY (id);


--
-- Name: customers customers_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_user_id_key UNIQUE (user_id);


--
-- Name: flyway_schema_history flyway_schema_history_pk; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.flyway_schema_history
    ADD CONSTRAINT flyway_schema_history_pk PRIMARY KEY (installed_rank);


--
-- Name: inventory inventory_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory
    ADD CONSTRAINT inventory_pkey PRIMARY KEY (id);


--
-- Name: inventory inventory_product_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory
    ADD CONSTRAINT inventory_product_id_key UNIQUE (product_id);


--
-- Name: inventory inventory_sku_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory
    ADD CONSTRAINT inventory_sku_key UNIQUE (sku);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: orders orders_order_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_order_number_key UNIQUE (order_number);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);


--
-- Name: payments payments_transaction_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_transaction_id_key UNIQUE (transaction_id);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: products products_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_slug_key UNIQUE (slug);


--
-- Name: reviews reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_pkey PRIMARY KEY (id);


--
-- Name: shipments shipments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipments
    ADD CONSTRAINT shipments_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: cart_items ux_cart_item; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT ux_cart_item UNIQUE (cart_id, product_id);


--
-- Name: reviews ux_review_customer_product; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT ux_review_customer_product UNIQUE (customer_id, product_id);


--
-- Name: wishlist_items ux_wishlist_item; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlist_items
    ADD CONSTRAINT ux_wishlist_item UNIQUE (customer_id, product_id);


--
-- Name: wishlist_items wishlist_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlist_items
    ADD CONSTRAINT wishlist_items_pkey PRIMARY KEY (id);


--
-- Name: flyway_schema_history_s_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX flyway_schema_history_s_idx ON public.flyway_schema_history USING btree (success);


--
-- Name: ix_addresses_customer; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_addresses_customer ON public.addresses USING btree (customer_id);


--
-- Name: ix_cart_items_product; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_cart_items_product ON public.cart_items USING btree (product_id);


--
-- Name: ix_carts_customer; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_carts_customer ON public.carts USING btree (customer_id);


--
-- Name: ix_categories_parent; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_categories_parent ON public.categories USING btree (parent_id);


--
-- Name: ix_customers_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_customers_user ON public.customers USING btree (user_id);


--
-- Name: ix_inventory_product; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_inventory_product ON public.inventory USING btree (product_id);


--
-- Name: ix_order_items_order; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_order_items_order ON public.order_items USING btree (order_id);


--
-- Name: ix_order_items_product; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_order_items_product ON public.order_items USING btree (product_id);


--
-- Name: ix_orders_coupon; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_orders_coupon ON public.orders USING btree (coupon_id);


--
-- Name: ix_orders_customer; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_orders_customer ON public.orders USING btree (customer_id);


--
-- Name: ix_orders_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_orders_status ON public.orders USING btree (status);


--
-- Name: ix_payments_order; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_payments_order ON public.payments USING btree (order_id);


--
-- Name: ix_products_category; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_products_category ON public.products USING btree (category_id);


--
-- Name: ix_reviews_product; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_reviews_product ON public.reviews USING btree (product_id);


--
-- Name: ix_shipments_order; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_shipments_order ON public.shipments USING btree (order_id);


--
-- Name: ix_wishlist_product; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_wishlist_product ON public.wishlist_items USING btree (product_id);


--
-- Name: ux_carts_one_active; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ux_carts_one_active ON public.carts USING btree (customer_id) WHERE ((status)::text = 'ACTIVE'::text);


--
-- Name: addresses addresses_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.addresses
    ADD CONSTRAINT addresses_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.customers(id) ON DELETE CASCADE;


--
-- Name: cart_items cart_items_cart_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_cart_id_fkey FOREIGN KEY (cart_id) REFERENCES public.carts(id) ON DELETE CASCADE;


--
-- Name: cart_items cart_items_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: carts carts_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.carts
    ADD CONSTRAINT carts_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.customers(id) ON DELETE CASCADE;


--
-- Name: categories categories_parent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.categories(id) ON DELETE SET NULL;


--
-- Name: customers customers_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: inventory inventory_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory
    ADD CONSTRAINT inventory_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: order_items order_items_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: order_items order_items_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: orders orders_coupon_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_coupon_id_fkey FOREIGN KEY (coupon_id) REFERENCES public.coupons(id);


--
-- Name: orders orders_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.customers(id);


--
-- Name: orders orders_shipping_address_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_shipping_address_id_fkey FOREIGN KEY (shipping_address_id) REFERENCES public.addresses(id);


--
-- Name: payments payments_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: products products_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id);


--
-- Name: reviews reviews_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.customers(id) ON DELETE CASCADE;


--
-- Name: reviews reviews_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: shipments shipments_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipments
    ADD CONSTRAINT shipments_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: wishlist_items wishlist_items_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlist_items
    ADD CONSTRAINT wishlist_items_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.customers(id) ON DELETE CASCADE;


--
-- Name: wishlist_items wishlist_items_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlist_items
    ADD CONSTRAINT wishlist_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict zO6xMYKmdfgsoiNYqFh3tinum40ebY9MNgAeSrd2woJsLVSeT5uRClkaky0BCqY

