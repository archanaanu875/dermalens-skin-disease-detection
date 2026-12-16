import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Disease from '../models/Disease.js';
import Recommendation from '../models/Recommendation.js';

export const SEED_DISEASES = [
  {
    name: 'Acne Vulgaris',
    description: 'A common inflammatory skin condition caused when hair follicles become clogged with oil and dead skin cells.',
    symptoms: ['Blackheads and whiteheads', 'Red inflamed bumps (papules)', 'Pus-filled pimples (pustules)', 'Oily skin texture'],
    causes: ['Excess sebum production', 'Clogged pores', 'Cutibacterium acnes bacteria', 'Hormonal fluctuations'],
    affectedAreas: ['Face', 'Forehead', 'Chest', 'Upper back', 'Shoulders'],
    severity: 'mild',
    recommendation: {
      precautions: ['Avoid squeezing or picking lesions', 'Avoid heavy pore-clogging cosmetics', 'Wash gently no more than twice daily'],
      homeCare: ['Use a mild non-comedogenic cleanser', 'Apply broad-spectrum oil-free sunscreen daily', 'Keep pillowcases clean'],
      nextSteps: ['Monitor response to gentle skincare over 4-6 weeks', 'Consult a dermatologist if painful nodules or scarring appear'],
      consultDoctor: true,
    },
  },
  {
    name: 'Atopic Dermatitis (Eczema)',
    description: 'A chronic inflammatory condition causing dry, itchy, and inflamed patches of skin.',
    symptoms: ['Dry scaly patches', 'Persistent itching', 'Redness or darker discoloration', 'Skin thickening from scratching'],
    causes: ['Skin barrier dysfunction', 'Genetic predisposition', 'Environmental allergens or irritants', 'Immune sensitivity'],
    affectedAreas: ['Inner elbows', 'Behind knees', 'Hands', 'Neck', 'Face'],
    severity: 'moderate',
    recommendation: {
      precautions: ['Avoid harsh fragranced soaps and detergents', 'Avoid very hot showers', 'Minimize scratching to prevent infection'],
      homeCare: ['Apply fragrance-free thick moisturizer within 3 minutes of bathing', 'Wear soft breathable cotton clothing'],
      nextSteps: ['Track flare triggers in a symptom log', 'Consult a doctor for targeted anti-inflammatory treatment if flares persist'],
      consultDoctor: true,
    },
  },
  {
    name: 'Psoriasis',
    description: 'An immune-mediated condition that speeds up skin cell turnover, forming well-defined scaly plaques.',
    symptoms: ['Raised well-demarcated plaques', 'Silvery-white scales', 'Dry cracked skin', 'Localized itching or soreness'],
    causes: ['Immune system overactivity', 'Genetic factors', 'Stress, skin injury, or infections'],
    affectedAreas: ['Scalp', 'Elbows', 'Knees', 'Lower back'],
    severity: 'moderate',
    recommendation: {
      precautions: ['Avoid picking or peeling plaques', 'Protect skin from cuts and sunburn', 'Limit smoking and alcohol triggers'],
      homeCare: ['Use gentle emollients to soften scales', 'Take lukewarm baths with colloidal oatmeal'],
      nextSteps: ['Schedule an evaluation with a dermatologist for prescription topicals or phototherapy', 'Report any joint pain or stiffness'],
      consultDoctor: true,
    },
  },
  {
    name: 'Tinea Corporis (Ringworm)',
    description: 'A superficial fungal skin infection producing circular or ring-shaped scaly patches with clearer centers.',
    symptoms: ['Ring-shaped rash with raised scaly border', 'Itching', 'Gradually expanding circular patches'],
    causes: ['Dermatophyte fungal infection', 'Skin-to-skin contact or contaminated towels/surfaces', 'Warm humid environments'],
    affectedAreas: ['Arms', 'Legs', 'Trunk', 'Neck'],
    severity: 'mild',
    recommendation: {
      precautions: ['Do not share towels, clothing, or bedding', 'Keep the area clean and thoroughly dry', 'Wash hands after touching the rash'],
      homeCare: ['Wear loose breathable fabrics', 'Keep surrounding skin dry after showering'],
      nextSteps: ['Consult a doctor or pharmacist to confirm fungal infection and get proper antifungal therapy', 'Avoid steroid-only creams without medical guidance'],
      consultDoctor: true,
    },
  },
  {
    name: 'Contact Dermatitis',
    description: 'A localized skin reaction triggered by direct contact with an irritant or allergen.',
    symptoms: ['Red rash at contact site', 'Burning, stinging, or itching', 'Small blisters or dryness'],
    causes: ['Irritants such as detergents or solvents', 'Allergens such as nickel, fragrances, or plant oils'],
    affectedAreas: ['Hands', 'Wrists', 'Face', 'Neck', 'Exposed skin'],
    severity: 'mild',
    recommendation: {
      precautions: ['Identify and discontinue exposure to suspected triggers', 'Avoid scratching broken skin'],
      homeCare: ['Rinse exposed skin gently with cool water', 'Apply cool compresses and bland barrier ointment'],
      nextSteps: ['Consult a doctor if swelling, blistering, or widespread rash develops', 'Consider patch testing for recurring reactions'],
      consultDoctor: true,
    },
  },
  {
    name: 'Rosacea',
    description: 'A chronic facial skin condition characterized by persistent redness, flushing, and visible small blood vessels.',
    symptoms: ['Central facial flushing', 'Persistent redness', 'Visible tiny blood vessels', 'Small red bumps'],
    causes: ['Vascular reactivity', 'Sun exposure', 'Genetic factors', 'Trigger foods, heat, or stress'],
    affectedAreas: ['Cheeks', 'Nose', 'Chin', 'Forehead'],
    severity: 'mild',
    recommendation: {
      precautions: ['Avoid known triggers such as intense sun, spicy foods, and alcohol', 'Avoid abrasive scrubs and alcohol-based toners'],
      homeCare: ['Use daily mineral sunscreen (SPF 30+)', 'Cleanse gently with lukewarm water'],
      nextSteps: ['Consult a dermatologist for tailored topical or vascular care', 'Seek prompt care if eye irritation occurs'],
      consultDoctor: true,
    },
  },
  {
    name: 'Vitiligo',
    description: 'An autoimmune pigment condition leading to well-defined patches of lost skin color.',
    symptoms: ['Smooth depigmented white patches', 'Symmetrical or segmental distribution', 'Premature whitening of hair in affected zones'],
    causes: ['Autoimmune loss of melanocytes', 'Genetic susceptibility'],
    affectedAreas: ['Face', 'Hands', 'Wrists', 'Around body openings'],
    severity: 'moderate',
    recommendation: {
      precautions: ['Protect depigmented skin strictly from sunburn', 'Avoid skin trauma where possible'],
      homeCare: ['Apply broad-spectrum SPF 50+ sunscreen on exposed patches'],
      nextSteps: ['Consult a dermatologist to confirm diagnosis and discuss repigmentation options'],
      consultDoctor: true,
    },
  },
  {
    name: 'Seborrheic Dermatitis',
    description: 'A common relapsing inflammatory condition affecting oil-rich areas, causing flaking and mild redness.',
    symptoms: ['Greasy yellowish or white flakes', 'Mild redness', 'Itching on scalp or facial folds'],
    causes: ['Malassezia yeast overgrowth', 'Sebum activity', 'Weather changes and stress'],
    affectedAreas: ['Scalp', 'Eyebrows', 'Sides of nose', 'Ears', 'Upper chest'],
    severity: 'mild',
    recommendation: {
      precautions: ['Avoid heavy oily hair products on affected scalp/skin', 'Avoid scratching flakes'],
      homeCare: ['Cleanse regularly with gentle non-irritating washes', 'Manage stress and keep skin moisturized'],
      nextSteps: ['Consult a clinician for medicated antifungal shampoos or gentle anti-inflammatory care if persistent'],
      consultDoctor: true,
    },
  },
  {
    name: 'Urticaria (Hives)',
    description: 'Raised, itchy welts on the skin that appear suddenly and often shift location within hours.',
    symptoms: ['Raised pink or skin-colored wheals', 'Intense itching', 'Transient welts that blanch when pressed'],
    causes: ['Histamine release', 'Allergic reactions', 'Viral infections', 'Physical pressure, cold, or stress'],
    affectedAreas: ['Trunk', 'Arms', 'Legs', 'Face'],
    severity: 'moderate',
    recommendation: {
      precautions: ['Seek emergency care immediately if accompanied by lip/tongue swelling or difficulty breathing', 'Avoid suspected food, drug, or heat triggers'],
      homeCare: ['Apply cool compresses to soothe itching', 'Wear loose light clothing'],
      nextSteps: ['Consult a doctor for antihistamine guidance or allergy evaluation if hives last beyond 48 hours'],
      consultDoctor: true,
    },
  },
  {
    name: 'Melanocytic Nevus (Mole)',
    description: 'A common pigmented skin growth composed of clusters of melanocytes; most are benign, though changing moles require clinical review.',
    symptoms: ['Uniform brown, tan, or flesh-colored spot', 'Round or oval border', 'Flat or slightly raised surface'],
    causes: ['Melanocyte clustering', 'Genetics', 'Ultraviolet sun exposure'],
    affectedAreas: ['Sun-exposed skin', 'Back', 'Arms', 'Legs', 'Face'],
    severity: 'varies',
    recommendation: {
      precautions: ['Monitor using the ABCDE rule (Asymmetry, Border, Color, Diameter, Evolving)', 'Do not attempt to burn, cut, or remove a mole at home'],
      homeCare: ['Practice daily sun protection with SPF 30+ sunscreen and protective clothing'],
      nextSteps: ['Consult a dermatologist promptly for dermoscopy if a mole changes size, shape, color, bleeds, or looks different from others'],
      consultDoctor: true,
    },
  },
];

export async function runSeed() {
  await connectDB();

  for (const item of SEED_DISEASES) {
    const normalized = item.name.trim().toLowerCase();
    await Disease.findOneAndUpdate(
      { normalizedName: normalized },
      {
        name: item.name,
        normalizedName: normalized,
        description: item.description,
        symptoms: item.symptoms,
        causes: item.causes,
        affectedAreas: item.affectedAreas,
        severity: item.severity,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    await Recommendation.findOneAndUpdate(
      { normalizedDiseaseName: normalized },
      {
        diseaseName: item.name,
        normalizedDiseaseName: normalized,
        precautions: item.recommendation.precautions,
        homeCare: item.recommendation.homeCare,
        nextSteps: item.recommendation.nextSteps,
        consultDoctor: item.recommendation.consultDoctor,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'archanaanu875@gmail.com').trim().toLowerCase();
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: process.env.SEED_ADMIN_NAME || 'Archana Admin',
      email: adminEmail,
      password: process.env.SEED_ADMIN_PASSWORD || 'ChangeMe123!',
      whatsapp: process.env.SEED_ADMIN_WHATSAPP || '+910000000000',
      location: process.env.SEED_ADMIN_LOCATION || 'India',
      role: 'admin',
      active: true,
    });
    console.log(`Seeded admin user: ${adminEmail}`);
  } else {
    console.log(`Admin user already exists: ${adminEmail}`);
  }

  console.log(`Seeded ${SEED_DISEASES.length} diseases and recommendations.`);
}

if (process.argv[1]?.endsWith('seedData.js')) {
  runSeed()
    .then(async () => {
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('Seed failed:', err.message);
      await mongoose.disconnect();
      process.exit(1);
    });
}
