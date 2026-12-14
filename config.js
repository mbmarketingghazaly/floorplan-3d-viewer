// Branding, contact and viewer settings. Edit this file to use the viewer for your own project.
export default {
  dataUrl: "data/units.json",
  projectName: "Floorplan 3D",
  projectSub: "Demo project",
  developer: "Your company",
  phone: "" /* WhatsApp number in international format, e.g. 15551234567 */,
  phoneDisplay: "",
  // Optional: display names per building code, e.g. { A: "Building A" }. Defaults to "مبنى <code>".
  buildings: null,
  // Optional: short description per unit "view" value, e.g. { Garden: "Quiet garden view" }.
  viewNotes: { Garden: "إطلالة على مساحات خضراء هادئة" },
  whatsappText: (d) =>
    `مرحبًا، مهتم بالوحدة ${d.code} (${d.area} م² – إطلالة ${d.view})، ممكن التفاصيل؟`,
  whatsappPriceText: (d) =>
    `مرحبًا، ممكن أعرف سعر الوحدة ${d.code} (${d.area} م²) وأنظمة السداد المتاحة؟`,
  wallHeight: 2.9,
  cutawayHeight: 1.25,
  fov: 42,
  walkFov: 70,
  tourStep: 3200,
  colors: {
    olive: 8951113,
    oliveDark: 5990970,
    wall: 16052714,
    wallTop: 14276040,
    glass: 10470888,
    slab: 7043652,
    highlight: 8951113,
  },
  categories: {
    reception: {
      key: "social",
      label: "استقبال ومعيشة",
      color: "#889549",
    },
    living: {
      key: "social",
      label: "استقبال ومعيشة",
      color: "#889549",
    },
    master: {
      key: "sleep",
      label: "غرف النوم",
      color: "#c9a66b",
    },
    bedroom: {
      key: "sleep",
      label: "غرف النوم",
      color: "#c9a66b",
    },
    bath: {
      key: "bath",
      label: "الحمامات",
      color: "#6fa8d6",
    },
    kitchen: {
      key: "kitchen",
      label: "المطبخ",
      color: "#d98b6a",
    },
    dressing: {
      key: "dressing",
      label: "دريسنج",
      color: "#9c9890",
    },
  },
  categoryOrder: ["social", "sleep", "bath", "kitchen", "dressing"],
};
