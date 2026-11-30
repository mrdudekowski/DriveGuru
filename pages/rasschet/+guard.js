import { redirect } from 'vike/abort'

export function guard() {
  throw redirect('/stoimost/#ceny', 301)
}
