/**
 * PLACEHOLDER: the Users & Identity contract is not defined.
 *
 * Only the identifier is modelled. Field names will mirror the service response
 * (snake_case) once the contract is agreed; see
 * docs/engineering/architecture/communication.md:339-352 and the models in
 * users/app/models.py.
 */

export type UserId = string;

/** Account roles defined in docs/product/03-user-personas.md. */
export type UserAccountType = 'food_lover' | 'food_business';

export type User = {
  readonly id: UserId;
};
