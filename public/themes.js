export const themes = {
  emerald: ['#29363e', '#196847', '#21a264', '#41d985', '#95ffc1'],
  ocean: ['#29363e', '#185083', '#207ec5', '#4bb9ff', '#a3e6ff'],
  violet: ['#303043', '#573492', '#8357d8', '#b38aff', '#e9caff'],
  rose: ['#3b2c37', '#8d2d53', '#cc4876', '#ff79ab', '#ffcadc'],
  amber: ['#38332b', '#884314', '#cd7620', '#ffb43e', '#ffe9a4'],
  ice: ['#29313a', '#485765', '#798b9c', '#b2c6d6', '#f5fbff'],
}
export const themeName = (name) =>
  Object.hasOwn(themes, name) ? name : 'emerald'
