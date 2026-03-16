'use server'

import { GoogleGenerativeAI } from '@google/generative-ai'

const API_KEY = process.env.GOOGLE_GEMINI_API_KEY || ''
const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null

// Utility to strip HTML for the AI
function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

export async function summarizeNote(contentHtml: string) {
  if (!genAI) {
    return "MOCK SUMMARY: This is a professional summary of your note. (Please provide a GOOGLE_GEMINI_API_KEY in your .env.local file to enable real AI features)."
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
    const prompt = `Summarize the following note content in 2-3 concise sentences:\n\n${stripHtml(contentHtml)}`
    
    const result = await model.generateContent(prompt)
    const response = await result.response
    return response.text()
  } catch (error) {
    console.error('AI Summary Error:', error)
    throw new Error('Failed to generate summary')
  }
}

export async function generateAiBullets(contentHtml: string) {
  if (!genAI) {
    return "<ul><li>MOCK KEY POINT 1: Set up your API key for real insights.</li><li>MOCK KEY POINT 2: AI can help you organize thoughts.</li></ul>"
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
    const prompt = `Extract the 3-5 most important key points from the following note content and format them as an HTML unordered list (<ul><li>...</li></ul>):\n\n${stripHtml(contentHtml)}`
    
    const result = await model.generateContent(prompt)
    const response = await result.response
    return response.text()
  } catch (error) {
    console.error('AI Bullets Error:', error)
    throw new Error('Failed to generate key points')
  }
}

export async function extractAiTopics(contentHtml: string) {
  if (!genAI) {
    return "Design, Productivity, Notes"
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
    const prompt = `Extract 3-5 relevant topics or tags from the following note content. Return only a comma-separated list of words:\n\n${stripHtml(contentHtml)}`
    
    const result = await model.generateContent(prompt)
    const response = await result.response
    return response.text()
  } catch (error) {
    console.error('AI Topics Error:', error)
    throw new Error('Failed to extract topics')
  }
}
