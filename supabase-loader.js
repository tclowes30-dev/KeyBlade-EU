(function () {
  const SUPABASE_URL = "https://ngxemqramftkktpqgslv.supabase.co/rest/v1/";
  const SUPABASE_KEY = "sb_publishable_vbKmXruJUrjqFPXlTfCgKA_OXU94kxn";

  async function getTable(table) {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/${table}?select=*`,
      {
        headers: {
          apikey: SUPABASE_KEY
        },
        cache: "no-store"
      }
    );

    if (!response.ok) {
      const detail = await response.text();
      throw new Error(
        `Could not load ${table}: ${response.status} - ${detail}`
      );
    }

    return response.json();
  }

  function loadApp() {
    const script = document.createElement("script");
    script.src = "app.js";
    document.body.appendChild(script);
  }

  async function loadDatabase() {
    const [
      brands,
      models,
      variants,
      blades,
      chips,
      extras
    ] = await Promise.all([
      getTable("brands"),
      getTable("models"),
      getTable("variants"),
      getTable("blade_profiles"),
      getTable("model_chips"),
      getTable("model_extras")
    ]);

    const newBrands = brands.map(brand => {
      const brandModels = models
        .filter(model => model.brand_id === brand.id)
        .map(model => {
          const modelVariants = variants
            .filter(variant => variant.model_id === model.id)
            .map(variant => [
              variant.generation || "",
              variant.years || "",
              (variant.blade_profiles || []).join(" / "),
              variant.key_type || "",
              variant.verify ? 1 : 0
            ]);

          return [model.name, modelVariants];
        });

      return {
        name: brand.name,
        country: brand.country || "",
        group: brand.brand_group || "",
        models: brandModels
      };
    });

    const newBlades = {};

    blades.forEach(blade => {
      newBlades[blade.code] = {
        style: blade.style || "",
        desc: blade.description || "",
        cuts: blade.cuts || "",
        lishi: blade.lishi || ""
      };
    });

    const newChips = {};
    const newExtras = {};

    variants.forEach(variant => {
      const model = models.find(
        item => item.id === variant.model_id
      );

      if (!model) return;

      const brand = brands.find(
        item => item.id === model.brand_id
      );

      if (!brand) return;

      const key =
        `${brand.name}|${model.name}|${variant.generation || ""}`;

      const chip = chips.find(
        item => item.variant_id === variant.id
      );

      if (chip) {
        newChips[key] = [
          (chip.chips || []).join(", ") || "Check original key",
          chip.verify ? 1 : 0
        ];
      }

      const extra = extras.find(
        item => item.variant_id === variant.id
      );

      if (extra) {
        newExtras[key] = {
          freq: extra.frequency || "Check original key",
          fv: extra.frequency_variants ? 1 : 0,
          oem: extra.oem || "",
          ov: extra.oem_variants ? 1 : 0
        };
      }
    });

    window.BRANDS = newBrands;
    window.BLADES = newBlades;
    window.CHIPS = newChips;
    window.EXTRAS = newExtras;

    console.log("KeyBlade EU database loaded from Supabase.");
  }

  loadDatabase()
    .catch(error => {
      console.warn(
        "Supabase could not be loaded. Using the local backup database.",
        error
      );
    })
    .finally(loadApp);
})();
