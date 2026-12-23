import type { SportSlug } from "@/domain/facts/types";
import type { PersonaSlug } from "@/personas";

/** Each sport shares its picture and colour with the analyst who covers it. */
export const SPORT_PICTURE: Record<SportSlug, PersonaSlug> = { cricket: "opener", basketball: "closer", football: "architect", f1: "professor", tennis: "iceman" };
