export const unixPractice = `pwd &&
  ls -la &&
  mkdir ./choorai-practice &&
  cd ./choorai-practice &&
  mkdir ./src &&
  pwd &&
  ls -la`;

export const windowsPractice = `& {
  $ErrorActionPreference = 'Stop'
  Get-Location
  Get-ChildItem -Force
  New-Item -ItemType Directory -Path ./choorai-practice
  Set-Location -LiteralPath ./choorai-practice
  New-Item -ItemType Directory -Path ./src
  Get-Location
  Get-ChildItem -Force
}`;
