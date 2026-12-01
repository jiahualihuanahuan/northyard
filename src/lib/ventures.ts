import type { T } from "@/lib/content";

export type StagingImage = {
  src: string;
  alt: T;
  caption: T;
};

export const STAGING = {
  path: "/staging",
  nav: { en: "Interior staging", zh: "室内陈设" } satisfies T,
  headline: { en: "A room that already feels lived in.", zh: "一间看起来已经住好的房间。" } satisfies T,
  card: {
    en: "Beds, linen, light, and the few things on a table. Set for a photograph or a showing.",
    zh: "床、布料、光线，和桌上的那几件东西。为拍摄或看房而布置。",
  } satisfies T,
  body: {
    en: "The furniture and the small things are arranged so a buyer can picture the house finished. Living rooms, bedrooms, and the table where people will sit.",
    zh: "家具和那些小东西摆好，让看房的人能想象住进去的样子。客厅、卧室，和将来坐下来吃饭的那张桌子。",
  } satisfies T,
  note: {
    en: "These photographs show the kind of room. Finished projects replace them as they are photographed.",
    zh: "这几张是陈设的样子。拍到完工的项目后会换上。",
  } satisfies T,
  images: [
    {
      src: "/images/staging/living.webp",
      alt: { en: "A living room set with a low sofa and afternoon light", zh: "矮沙发的客厅，下午的光从一侧进来" },
      caption: { en: "Living room", zh: "客厅" },
    },
    {
      src: "/images/staging/bedroom.webp",
      alt: { en: "A bed made with white linen and one wool throw", zh: "白床品，一条羊毛毯" },
      caption: { en: "Bedroom", zh: "卧室" },
    },
    {
      src: "/images/staging/dining.webp",
      alt: { en: "A dining table set for four", zh: "摆好的四人餐桌" },
      caption: { en: "Dining", zh: "餐厅" },
    },
  ] satisfies StagingImage[],
};

export type ListingFact = { label: T; value: T };

export type Listing = {
  mls: string;
  /** Sale price or monthly rent, as shown on the page. */
  intent: "sale" | "lease";
  price: string;
  priceValue: number;
  address: string;
  city: string;
  region: string;
  postal: string;
  area: T;
  image: string;
  alt: T;
  /** Measured plan, when the listing publishes one. Not a photograph of the unit. */
  plan?: string;
  planAlt?: T;
  summary: T;
  body: T[];
  facts: ListingFact[];
  schools: string[];
  listed: string;
};

export const LISTINGS: Listing[] = [
  {
    mls: "N14176994",
    intent: "sale",
    price: "$2,998,000",
    priceValue: 2998000,
    address: "32 Gainsville Avenue",
    city: "Markham",
    region: "ON",
    postal: "L3R 1W8",
    area: { en: "Unionville, Markham", zh: "万锦 Unionville" },
    image: "/images/listings/n14176994-front.webp",
    alt: {
      en: "Front of 32 Gainsville Avenue, a stone two-storey house in Unionville",
      zh: "Unionville 石砌两层住宅 32 Gainsville Avenue 的正面",
    },
    summary: {
      en: "A custom two-storey in Unionville, a short walk to Main Street and Toogood Pond. Four bedrooms upstairs, each with an ensuite, and a finished basement.",
      zh: "Unionville 的定制两层，步行可到 Main Street 和 Toogood Pond。楼上四间卧室，每间带套卫，地下室已完工。",
    },
    body: [
      {
        en: "The house sits about a five-minute walk from historic Main Street Unionville and Toogood Pond. Outside: an interlocking driveway, separate double garage doors, pot lights, and a wood deck on a private fenced backyard. The grounds are already landscaped.",
        zh: "离 Unionville 老街 Main Street 和 Toogood Pond 大约步行五分钟。外面是连锁砖车道、分开的双车库门、筒灯，以及私人围合后院里的木平台。庭院已经做过景观。",
      },
      {
        en: "The main floor has a home office, oak floors, a fireplace, and a kitchen with granite counters, a large island and built-in appliances. The dining room opens to the deck.",
        zh: "一楼有书房、橡木地板、壁炉，以及花岗岩台面、大岛台和嵌入式电器的厨房。餐厅通向露台。",
      },
      {
        en: "Upstairs are four bedrooms. Each has its own ensuite. The basement is finished, with a recreation area and a bar. The lot is 52 by 125.92 feet. The cross street is Main Street and Highway 7. The size on the listing is 3,500 to 5,000 square feet.",
        zh: "楼上四间卧室，每间有独立套卫。地下室已完工，有娱乐区和吧台。地块 52 乘 125.92 英尺。路口是 Main Street 与 7 号公路。挂牌面积 3,500 至 5,000 平方英尺。",
      },
    ],
    facts: [
      { label: { en: "Price", zh: "价格" }, value: { en: "$2,998,000", zh: "$2,998,000" } },
      { label: { en: "Status", zh: "状态" }, value: { en: "For sale", zh: "在售" } },
      { label: { en: "Type", zh: "类型" }, value: { en: "Detached, 2-storey", zh: "独立屋，两层" } },
      {
        label: { en: "Bedrooms", zh: "卧室" },
        value: { en: "4 upstairs, each with an ensuite", zh: "楼上 4 间，每间带套卫" },
      },
      { label: { en: "Bathrooms", zh: "卫生间" }, value: { en: "6", zh: "6" } },
      {
        label: { en: "Size", zh: "面积" },
        value: { en: "3,500–5,000 sq ft", zh: "3,500–5,000 平方英尺" },
      },
      { label: { en: "Lot", zh: "地块" }, value: { en: "52 × 125.92 ft", zh: "52 × 125.92 英尺" } },
      { label: { en: "Parking", zh: "车位" }, value: { en: "6, including a 2-car garage", zh: "6 个，含双车库" } },
      { label: { en: "Basement", zh: "地下室" }, value: { en: "Finished", zh: "已完工" } },
      { label: { en: "Age", zh: "房龄" }, value: { en: "6–15 years", zh: "6–15 年" } },
      { label: { en: "Taxes", zh: "地税" }, value: { en: "$14,896.91 (2026)", zh: "$14,896.91（2026）" } },
      { label: { en: "MLS", zh: "MLS" }, value: { en: "N14176994", zh: "N14176994" } },
    ],
    schools: [],
    listed: "2026-11-13",
  },
  {
    mls: "C14215350",
    intent: "sale",
    price: "$2,499,000",
    priceValue: 2499000,
    address: "258 Horsham Avenue",
    city: "Toronto",
    region: "ON",
    postal: "M2R 1G4",
    area: { en: "Willowdale West, North York", zh: "北约克 Willowdale West" },
    image: "/images/listings/c14215350-front.webp",
    alt: {
      en: "Front of 258 Horsham Avenue, a stone two-storey house in Willowdale",
      zh: "Willowdale 石砌两层住宅 258 Horsham Avenue 的正面",
    },
    summary: {
      en: "A custom two-storey in Willowdale West. Four bedrooms, five bathrooms, a stone front, and a fenced yard with a deck.",
      zh: "Willowdale West 的定制两层。四间卧室、五间卫生间、石材立面，围合后院带木平台。",
    },
    body: [
      {
        en: "Stone on the front, copper over the garage, an interlocking driveway, and a fenced backyard with a wood deck. The house is a short distance from transit, parks and everyday shops in Willowdale.",
        zh: "石材立面，车库上方有铜屋顶，连锁砖车道，围合后院带木平台。离 Willowdale 的公交、公园和日常商店不远。",
      },
      {
        en: "Inside, a double-height foyer, hardwood floors, an oak staircase, and coffered ceilings. The kitchen has a centre island. There are two gas fireplaces. The primary bedroom has a tray ceiling and its own fireplace.",
        zh: "室内是双层高门厅、硬木地板、橡木楼梯和藻井天花。厨房有中岛。两处燃气壁炉。主卧有托盘天花和自己的壁炉。",
      },
      {
        en: "The basement is walk-up, with a separate entrance and a walk-out. Four bedrooms and five bathrooms. The listing size is 3,500 to 5,000 square feet, on a lot of 55 by 132 feet. Six parking spaces, two of them in the attached garage.",
        zh: "地下室可从上层走进，有独立入口，并可走出室外。四间卧室、五间卫生间。挂牌面积 3,500 至 5,000 平方英尺，地块 55 乘 132 英尺。六个车位，其中两个在连体车库。",
      },
    ],
    facts: [
      { label: { en: "Price", zh: "价格" }, value: { en: "$2,499,000", zh: "$2,499,000" } },
      { label: { en: "Status", zh: "状态" }, value: { en: "For sale", zh: "在售" } },
      { label: { en: "Type", zh: "类型" }, value: { en: "Detached, 2-storey", zh: "独立屋，两层" } },
      { label: { en: "Bedrooms", zh: "卧室" }, value: { en: "4", zh: "4" } },
      { label: { en: "Bathrooms", zh: "卫生间" }, value: { en: "5", zh: "5" } },
      {
        label: { en: "Size", zh: "面积" },
        value: { en: "3,500–5,000 sq ft", zh: "3,500–5,000 平方英尺" },
      },
      { label: { en: "Lot", zh: "地块" }, value: { en: "55 × 132 ft", zh: "55 × 132 英尺" } },
      { label: { en: "Parking", zh: "车位" }, value: { en: "6, including a 2-car garage", zh: "6 个，含双车库" } },
      {
        label: { en: "Basement", zh: "地下室" },
        value: { en: "Walk-up, separate entrance, walk-out", zh: "可上走，独立入口，可走出" },
      },
      { label: { en: "Age", zh: "房龄" }, value: { en: "6–15 years", zh: "6–15 年" } },
      { label: { en: "Taxes", zh: "地税" }, value: { en: "$14,238.71 (2025)", zh: "$14,238.71（2025）" } },
      {
        label: { en: "Open house", zh: "开放日" },
        value: { en: "Dec 5 and Dec 6, 2–5 pm", zh: "12 月 5 日与 6 日，下午 2 点至 5 点" },
      },
      { label: { en: "MLS", zh: "MLS" }, value: { en: "C14215350", zh: "C14215350" } },
    ],
    schools: [],
    listed: "2026-11-26",
  },
  {
    mls: "N14119300",
    intent: "sale",
    price: "$1,699,000",
    priceValue: 1699000,
    address: "45 John Button Boulevard",
    city: "Markham",
    region: "ON",
    postal: "L3R 9A7",
    area: { en: "Buttonville, Markham", zh: "万锦 Buttonville" },
    image: "/images/listings/n14119300-aerial.webp",
    alt: {
      en: "Autumn aerial of 45 John Button Boulevard in Buttonville",
      zh: "秋天从空中看 Buttonville 的 45 John Button Boulevard",
    },
    summary: {
      en: "A detached two-storey beside Unionville. Four bedrooms upstairs, a finished basement, and a deep backyard with a gazebo and a shed.",
      zh: "紧挨 Unionville 的独立两层。楼上四间卧室，地下室已完工，后院进深大，有凉亭和储物棚。",
    },
    body: [
      {
        en: "The main floor keeps the living room and the family room separate, and the kitchen opens to a breakfast area off an island. Upstairs are four bedrooms. The primary has an ensuite and a walk-in closet.",
        zh: "一楼客厅和家庭厅分开。厨房连着岛台和早餐区。楼上四间卧室，主卧带套卫和步入式衣橱。",
      },
      {
        en: "The basement is finished: a recreation room, a gas fireplace, and a room that can be an office or a fifth bedroom. Above grade is 3,457 square feet, and the finished basement is about 1,600.",
        zh: "地下室已完工：娱乐室、燃气壁炉，以及一间可作书房或第五间卧室的房间。地上 3,457 平方英尺，完工地下室大约 1,600。",
      },
      {
        en: "The backyard is already landscaped, with a gazebo and a garden shed. The lot is 49.38 by 138.56 feet. YRT, parks, T&T, and Markham Town Centre are close. The 404, the 407, and the GO station are a short drive.",
        zh: "后院已经做了景观，有凉亭和储物棚。地块 49.38 乘 138.56 英尺。附近有 YRT、公园、大统华和万锦广场。开车不久可到 404、407 和 GO 站。",
      },
    ],
    facts: [
      { label: { en: "Price", zh: "价格" }, value: { en: "$1,699,000", zh: "$1,699,000" } },
      { label: { en: "Status", zh: "状态" }, value: { en: "For sale", zh: "在售" } },
      { label: { en: "Type", zh: "类型" }, value: { en: "Detached, 2-storey", zh: "独立屋，两层" } },
      {
        label: { en: "Bedrooms", zh: "卧室" },
        value: { en: "4 upstairs, plus a room below", zh: "楼上 4 间，楼下还可一间" },
      },
      { label: { en: "Bathrooms", zh: "卫生间" }, value: { en: "4", zh: "4" } },
      {
        label: { en: "Size", zh: "面积" },
        value: { en: "3,457 sq ft above grade", zh: "地上 3,457 平方英尺" },
      },
      {
        label: { en: "Basement", zh: "地下室" },
        value: { en: "Finished, about 1,600 sq ft", zh: "已完工，约 1,600 平方英尺" },
      },
      { label: { en: "Lot", zh: "地块" }, value: { en: "49.38 × 138.56 ft", zh: "49.38 × 138.56 英尺" } },
      { label: { en: "Parking", zh: "车位" }, value: { en: "4", zh: "4" } },
      { label: { en: "Taxes", zh: "地税" }, value: { en: "$9,446 (2026, as listed)", zh: "$9,446（2026，挂牌所载）" } },
      { label: { en: "MLS", zh: "MLS" }, value: { en: "N14119300", zh: "N14119300" } },
    ],
    schools: [
      "Unionville High School",
      "Buttonville Public School",
      "St. Justin Martyr",
      "École élémentaire catholique Marguerite-Bourgeoys",
    ],
    listed: "2026-10-27",
  },
  {
    mls: "W14222800",
    intent: "lease",
    price: "$2,400 / month",
    priceValue: 2400,
    address: "816-1060 Sheppard Avenue West",
    city: "Toronto",
    region: "ON",
    postal: "M3J 0G7",
    area: { en: "North York, York University Heights", zh: "北约克 York University Heights" },
    image: "/images/listings/w14222800-building.webp",
    alt: {
      en: "The Metropolis at Metro Place building at 1060 Sheppard Avenue West",
      zh: "1060 Sheppard Avenue West 的大都会 Metro Place",
    },
    plan: "/images/listings/w14222800-plan.webp",
    planAlt: {
      en: "Floor plan for the 1-bedroom plus den, about 670 square feet, with an 80 square foot balcony",
      zh: "一卧加书房户型图，约 670 平方英尺，阳台约 80 平方英尺",
    },
    summary: {
      en: "A 1-bedroom plus den at Metropolis at Metro Place. About 670 square feet, a balcony, one underground parking space, and a locker. Available January 1, 2027.",
      zh: "大都会 Metro Place 的一卧加书房。约 670 平方英尺，带阳台、一个地下车位和储物柜。2027 年 1 月 1 日起可入住。",
    },
    body: [
      {
        en: "The layout is a living and dining room, a kitchen with a breakfast bar, a primary bedroom with a walk-in closet, a four-piece bathroom, and a separate den that can be an office. Laundry is in the unit. The exposure is south. It is unfurnished.",
        zh: "格局是客餐厅、带早餐吧的厨房、带步入式衣橱的主卧、一套四件套卫生间，以及一间可作书房的独立 den。室内有洗衣。朝南。不带家具。",
      },
      {
        en: "The suite is about 670 square feet, within the listing range of 600 to 699, plus a balcony of about 80 square feet. One underground parking space and an owned locker are included. The tenant pays hydro. Water is included. Pets are not allowed. The term on the listing is 12 months. A rental application, credit check, employment letter, and references are required.",
        zh: "套内约 670 平方英尺（挂牌区间 600 至 699），阳台约 80 平方英尺。含一个地下车位和一个自有储物柜。租客付电费，水费包含在内。不可养宠物。挂牌租期 12 个月。需要租赁申请、信用检查、在职证明和推荐人。",
      },
      {
        en: "The building has a concierge, an exercise room, an indoor pool, a sauna, a party room, visitor parking, and guest suites. Sheppard West station is a short walk. Allen Road and Highway 401 are close. The cross street is Sheppard and Allen Road.",
        zh: "楼内有礼宾、健身房、室内泳池、桑拿、宴会厅、访客车位和客房。步行可到 Sheppard West 地铁站。离 Allen Road 和 401 很近。路口是 Sheppard 与 Allen Road。",
      },
    ],
    facts: [
      { label: { en: "Rent", zh: "租金" }, value: { en: "$2,400 / month", zh: "每月 $2,400" } },
      { label: { en: "Status", zh: "状态" }, value: { en: "For lease", zh: "出租" } },
      { label: { en: "Available", zh: "可入住" }, value: { en: "January 1, 2027", zh: "2027 年 1 月 1 日" } },
      { label: { en: "Term", zh: "租期" }, value: { en: "12 months", zh: "12 个月" } },
      { label: { en: "Type", zh: "类型" }, value: { en: "Condo apartment", zh: "公寓" } },
      { label: { en: "Bedrooms", zh: "卧室" }, value: { en: "1 + den", zh: "1 卧 + 书房" } },
      { label: { en: "Bathrooms", zh: "卫生间" }, value: { en: "1", zh: "1" } },
      {
        label: { en: "Size", zh: "面积" },
        value: { en: "About 670 sq ft, plus an 80 sq ft balcony", zh: "约 670 平方英尺，另加 80 平方英尺阳台" },
      },
      { label: { en: "Exposure", zh: "朝向" }, value: { en: "South", zh: "南" } },
      { label: { en: "Parking", zh: "车位" }, value: { en: "1, underground", zh: "1 个，地下" } },
      { label: { en: "Locker", zh: "储物柜" }, value: { en: "Owned", zh: "自有" } },
      { label: { en: "Laundry", zh: "洗衣" }, value: { en: "Washer and dryer in the unit", zh: "室内洗衣机和烘干机" } },
      {
        label: { en: "Utilities", zh: "水电" },
        value: { en: "Tenant pays hydro. Water included.", zh: "租客付电费。水费包含。" },
      },
      { label: { en: "Pets", zh: "宠物" }, value: { en: "Not allowed", zh: "不可" } },
      { label: { en: "Furnished", zh: "家具" }, value: { en: "No", zh: "无" } },
      { label: { en: "MLS", zh: "MLS" }, value: { en: "W14222800", zh: "W14222800" } },
    ],
    schools: [],
    listed: "2026-12-01",
  },
];

export function getListing(mls: string) {
  const key = mls.toUpperCase();
  return LISTINGS.find((item) => item.mls === key);
}
