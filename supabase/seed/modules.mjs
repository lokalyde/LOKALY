// PROJ-1: Registry of sample-data modules for the TEST project.
//
// Each later feature adds its own module here (e.g. merchants in PROJ-5,
// products in PROJ-10, orders in PROJ-15). A module looks like:
//
//   {
//     name: 'Händler',
//     // remove everything this module created (called in reverse order)
//     async reset(admin) { ... },
//     // create the sample data (called in list order)
//     async seed(admin) { ... },
//   }
//
// `admin` is a Supabase client with the secret key.
// Rules: only invented names, addresses and photos — never real people or businesses.

export const seedModules = []
