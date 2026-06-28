PS C:\Users\abhay\Claude\Projects\Recipe website> npm run build

> rasoiSetu@0.1.0 build
> tsc && vite build

src/services/mockData.ts:890:107 - error TS2820: Type '"north-indian"' is not assignable to type 'CuisineType | undefined'. Did you mean '"south-indian"'?

890     servings:6, servings_unit:'servings', difficulty:'easy', diet_type:'vegetarian', meal_type:'dessert', cuisine:'north-indian',
                                                                                                              ~~~~~~~

  src/types/database.ts:70:3
    70   cuisine: CuisineType
         ~~~~~~~
    The expected type comes from property 'cuisine' which is declared here on type 'Partial<Recipe>'

src/services/mockData.ts:935:82 - error TS2322: Type '"beverage"' is not assignable to type 'MealType | undefined'.

935     servings:2, servings_unit:'cups', difficulty:'easy', diet_type:'vegetarian', meal_type:'beverage', cuisine:'north-indian',
                                                                                     ~~~~~~~~~

  src/types/database.ts:69:3
    69   meal_type: MealType
         ~~~~~~~~~
    The expected type comes from property 'meal_type' which is declared here on type 'Partial<Recipe>'

src/services/mockData.ts:935:104 - error TS2820: Type '"north-indian"' is not assignable to type 'CuisineType | undefined'. Did you mean '"south-indian"'?

935     servings:2, servings_unit:'cups', difficulty:'easy', diet_type:'vegetarian', meal_type:'beverage', cuisine:'north-indian',
                                                                                                           ~~~~~~~

  src/types/database.ts:70:3
    70   cuisine: CuisineType
         ~~~~~~~
    The expected type comes from property 'cuisine' which is declared here on type 'Partial<Recipe>'

src/services/mockData.ts:959:107 - error TS2820: Type '"north-indian"' is not assignable to type 'CuisineType | undefined'. Did you mean '"south-indian"'?

959     servings:20, servings_unit:'laddoos', difficulty:'easy', diet_type:'vegetarian', meal_type:'dessert', cuisine:'north-indian',
                                                                                                              ~~~~~~~

  src/types/database.ts:70:3
    70   cuisine: CuisineType
         ~~~~~~~
    The expected type comes from property 'cuisine' which is declared here on type 'Partial<Recipe>'

src/services/mockData.ts:981:107 - error TS2820: Type '"north-indian"' is not assignable to type 'CuisineType | undefined'. Did you mean '"south-indian"'?

981     servings:24, servings_unit:'gujiyas', difficulty:'hard', diet_type:'vegetarian', meal_type:'dessert', cuisine:'north-indian',
                                                                                                              ~~~~~~~

  src/types/database.ts:70:3
    70   cuisine: CuisineType
         ~~~~~~~
    The expected type comes from property 'cuisine' which is declared here on type 'Partial<Recipe>'

src/services/mockData.ts:1097:85 - error TS2322: Type '"beverage"' is not assignable to type 'MealType | undefined'.

1097     servings:4, servings_unit:'glasses', difficulty:'easy', diet_type:'vegetarian', meal_type:'beverage', cuisine:'north-indian',
                                                                                         ~~~~~~~~~

  src/types/database.ts:69:3
    69   meal_type: MealType
         ~~~~~~~~~
    The expected type comes from property 'meal_type' which is declared here on type 'Partial<Recipe>'

src/services/mockData.ts:1097:107 - error TS2820: Type '"north-indian"' is not assignable to type 'CuisineType | undefined'. Did you mean '"south-indian"'?

1097     servings:4, servings_unit:'glasses', difficulty:'easy', diet_type:'vegetarian', meal_type:'beverage', cuisine:'north-indian',
                                                                                                               ~~~~~~~

  src/types/database.ts:70:3
    70   cuisine: CuisineType
         ~~~~~~~
    The expected type comes from property 'cuisine' which is declared here on type 'Partial<Recipe>'

src/services/mockData.ts:1121:104 - error TS2820: Type '"north-indian"' is not assignable to type 'CuisineType | undefined'. Did you mean '"south-indian"'?

1121     servings:20, servings_unit:'jalebis', difficulty:'medium', diet_type:'vegan', meal_type:'dessert', cuisine:'north-indian',
                                                                                                            ~~~~~~~

  src/types/database.ts:70:3
    70   cuisine: CuisineType
         ~~~~~~~
    The expected type comes from property 'cuisine' which is declared here on type 'Partial<Recipe>'

src/services/recipes.ts:157:70 - error TS2551: Property 'catch' does not exist on type 'PostgrestFilterBuilder<any, any, any, any, "increment_recipe_views", null, "RPC", false>'. Did you mean 'match'?

157       supabase.rpc('increment_recipe_views', { recipe_id: data.id }).catch(() => {})
                                                                         ~~~~~

  node_modules/@supabase/postgrest-js/dist/index.d.mts:1941:3
    1941   match<ColumnName extends string & keyof Row>(query: Record<ColumnName, Row[ColumnName]>): this;
           ~~~~~
    'match' is declared here.


Found 9 errors in 2 files.

Errors  Files
     8  src/services/mockData.ts:890
     1  src/services/recipes.ts:157
PS C:\Users\abhay\Claude\Projects\Recipe website>

