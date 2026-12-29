import { API_BASE_URL } from '../config'
import { MOCK_SERVICES, searchTreatments } from '../data/treatmentsData'
import { PAGE_PATHS } from '../routes/pageRoutes'

interface WebMcpTool {
  name: string
  description: string
  inputSchema: Record<string, unknown>
  execute: (args: Record<string, unknown>) => Promise<unknown> | unknown
}

interface ModelContextNavigator extends Navigator {
  modelContext?: {
    registerTool: (tool: WebMcpTool) => void
  }
}

/**
 * Exposes read-only and navigation tools to in-browser AI agents supporting WebMCP
 * (navigator.modelContext.registerTool). Safe no-op on browsers without WebMCP.
 */
export function registerWebMcpTools(): void {
  const nav = navigator as ModelContextNavigator
  if (!nav.modelContext || typeof nav.modelContext.registerTool !== 'function') {
    return
  }

  try {
    nav.modelContext.registerTool({
      name: 'search_treatments',
      description: 'Search clinical dermatology, hair, laser, and cosmetic treatments offered by YCDC.',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Treatment keyword such as acne, laser, PRP, GFC, or peel.' },
        },
        required: ['query'],
      },
      execute: async (args) => {
        const query = String(args.query || '').trim()
        if (!query) return []

        try {
          const res = await fetch(`${API_BASE_URL}/services`)
          if (res.ok) {
            const list = await res.json()
            if (Array.isArray(list) && list.length > 0) {
              return searchTreatments(query, list).slice(0, 10)
            }
          }
        } catch {
          // Fall back to bundled catalog when API is offline
        }
        return searchTreatments(query, MOCK_SERVICES).slice(0, 10)
      },
    })

    nav.modelContext.registerTool({
      name: 'get_clinic_locations',
      description: 'Get addresses, phone numbers, email, and working hours for YCDC clinics in Thiruvananthapuram and Bengaluru.',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      execute: () => ({
        clinics: [
          {
            name: 'YCDC — Pattom, Thiruvananthapuram',
            accreditation: 'NABH Accredited & ISO 9001:2015',
            address: 'Opp. Vydyuthi Bhavan, Pattom, Thiruvananthapuram, Kerala 695004',
            email: 'ycdcmail@yahoo.com',
            phone: '0471 2554545 / 2444315 / 4248545 / 4252545',
            hours: 'Mon–Sat: 8:00 AM–8:00 PM; Sun: 9:00 AM–2:00 PM',
          },
          {
            name: 'YCDC — Whitefield, Bengaluru',
            address: '2nd Floor, ACE Odyssey, Doddanekkundi Industrial Area, Graphite India Main Road, Mahadevapura, Bengaluru, Karnataka 560048',
            email: 'care.ycdcblr@gmail.com',
            phone: '+91 88842 54545',
            hours: 'Mon–Sat: 10:00 AM–8:00 PM; Sun: 10:00 AM–2:00 PM',
          },
        ],
      }),
    })

    nav.modelContext.registerTool({
      name: 'navigate_to_page',
      description: 'Navigate to a YCDC website page such as home, about, treatments, team, before-after, gallery, blog, contact, or privacy.',
      inputSchema: {
        type: 'object',
        properties: {
          page: {
            type: 'string',
            enum: Object.keys(PAGE_PATHS).filter((p) => p !== 'admin'),
          },
        },
        required: ['page'],
      },
      execute: (args) => {
        const key = String(args.page || 'home') as keyof typeof PAGE_PATHS
        const path = PAGE_PATHS[key]
        if (!path || key === 'admin') {
          return { navigated: false, error: 'Unknown page' }
        }
        window.location.assign(path)
        return { navigated: true, path }
      },
    })
  } catch {
    // Ignore duplicate registration or experimental API errors
  }
}
