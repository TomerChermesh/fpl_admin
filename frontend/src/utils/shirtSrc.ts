// Every kit image, bundled at build time and looked up by file name
const shirts = import.meta.glob<string>('../assets/shirts/*.png', { eager: true, import: 'default' })

const shirt = (name: string): string | undefined => shirts[`../assets/shirts/${name}.png`]

export function shirtImageSrc(teamId: number, goalkeeper = false): string {
  // Falls back to the outfield shirt when there is no goalkeeper kit, then to the blank shirt
  return (goalkeeper ? shirt(`${teamId}_gk`) : undefined) ?? shirt(String(teamId)) ?? shirt('0') ?? ''
}
