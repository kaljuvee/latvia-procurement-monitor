# Latvia Procurement Monitor

A full-stack web application for monitoring and analyzing Latvian public procurement data from the Procurement Monitoring Bureau (Iepirkumu uzraudzības birojs).

## Overview

This application provides real-time access to Latvia's public procurement notices, featuring advanced search capabilities, detailed procurement information, and comprehensive analytics dashboards. The system automatically synchronizes data daily from the official open data service.

## Features

### Core Functionality
- **Daily Data Synchronization**: Automated ingestion of procurement notices from Latvia's open data API
- **Advanced Search & Filtering**: Search by organization, procurement title, CPV codes, notice types, and date ranges
- **Detailed Procurement Views**: Complete information including contracting authorities, contact details, estimated values, and deadlines
- **Pagination**: Efficient browsing through large datasets with server-side pagination

### Analytics Dashboard
- **Summary Statistics**: Total notices, total estimated value, average procurement value
- **Timeline Visualization**: 30-day procurement activity trends
- **Top Organizations**: Bar chart showing most active contracting authorities
- **CPV Distribution**: Pie chart of procurement categories
- **Notice Type Analysis**: Distribution of different procurement notice types

### Admin Features
- **Manual Data Sync**: Admin users can trigger on-demand data synchronization
- **Sync History**: Track all data synchronization operations with detailed logs
- **Role-Based Access Control**: Admin and user roles with appropriate permissions

## Tech Stack

### Frontend
- **React 19**: Modern UI library with latest features
- **TypeScript**: Type-safe development
- **Tailwind CSS 4**: Utility-first CSS framework with OKLCH color system
- **shadcn/ui**: High-quality, accessible component library
- **Recharts**: Composable charting library for data visualization
- **Wouter**: Lightweight routing solution
- **tRPC React Query**: End-to-end type-safe API client

### Backend
- **Node.js 22**: JavaScript runtime
- **Express 4**: Web application framework
- **tRPC 11**: End-to-end typesafe APIs
- **Drizzle ORM**: TypeScript ORM for database operations
- **MySQL/TiDB**: Relational database
- **Superjson**: Automatic serialization of complex types (Date, BigInt, etc.)

### Development Tools
- **Vite 7**: Next-generation frontend tooling
- **TSX**: TypeScript execution environment
- **pnpm**: Fast, disk space efficient package manager
- **ESLint**: Code linting
- **TypeScript 5.8**: Static type checking

### Infrastructure
- **Manus OAuth**: Authentication and user management
- **JWT**: Secure session management
- **Axios**: HTTP client for external API calls

## Architecture

### Database Schema

#### `procurement_notices` Table
Stores all procurement notice data with the following key fields:
- Identification: `id`, `identifier`, `country_code`
- Procurement Details: `name`, `description`, `notice_type`, `procedure_type`, `cpv_type`
- Organization: `organization_name`, `organization_city`, `organization_identifier`
- Financial: `estimated_value`, `currency`
- Dates: `public_opening_date`, `deadline_receipt_tenders_date`
- Contact: `contact_name`, `contact_email`, `contact_telephone`
- Links: `documents_url`, `submission_url`
- Metadata: `created_at`, `updated_at`

#### `data_sync_log` Table
Tracks data synchronization operations:
- Status tracking: `status` (success/failed/in_progress)
- Metrics: `records_processed`, `records_added`, `records_updated`
- Error handling: `error_message`
- Timestamps: `created_at`

### API Structure

The application uses tRPC for type-safe API communication:

#### Procurement Routes
- `procurement.list`: Paginated list with search and filters
- `procurement.getById`: Detailed procurement information
- `procurement.syncStatus`: Latest synchronization status
- `procurement.syncHistory`: Historical sync operations
- `procurement.triggerSync`: Manual data sync (admin only)

#### Analytics Routes
- `procurement.analytics.summary`: Overall statistics
- `procurement.analytics.topOrganizations`: Most active organizations
- `procurement.analytics.cpvDistribution`: Category distribution
- `procurement.analytics.timeline`: Daily activity over time

### Data Ingestion

The system fetches data from Latvia's Procurement Monitoring Bureau open data service:

**Data Source**: `https://open.iub.gov.lv/data/notice/{year}/{month}/{day}-{month}-{year}.json`

**Process**:
1. Fetch daily JSON files from the open data API
2. Parse and validate procurement notices
3. Upsert records into database (insert new, update existing)
4. Log synchronization results
5. Handle errors gracefully with detailed logging

## Installation

### Prerequisites
- Node.js 22.x or higher
- MySQL/TiDB database
- pnpm package manager

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/kaljuvee/latvia-procurement-monitor.git
   cd latvia-procurement-monitor
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Configure environment variables**
   
   The following environment variables are automatically configured by the Manus platform:
   - `DATABASE_URL`: MySQL/TiDB connection string
   - `JWT_SECRET`: Session cookie signing secret
   - `VITE_APP_ID`: Manus OAuth application ID
   - `OAUTH_SERVER_URL`: Manus OAuth backend base URL
   - `VITE_OAUTH_PORTAL_URL`: Manus login portal URL
   - `OWNER_OPEN_ID`, `OWNER_NAME`: Owner information
   - `VITE_APP_TITLE`: Application title
   - `VITE_APP_LOGO`: Application logo

4. **Initialize database**
   ```bash
   pnpm db:push
   ```

5. **Start development server**
   ```bash
   pnpm dev
   ```

6. **Trigger initial data sync**
   
   Log in as admin and click the "Sync Data" button in the UI, or use the tRPC procedure.

## Usage

### For End Users

1. **Browse Procurements**: Navigate to `/procurements` to search and filter procurement notices
2. **View Details**: Click on any procurement to see complete information
3. **Analyze Trends**: Visit `/analytics` to explore procurement trends and statistics

### For Administrators

1. **Manual Sync**: Use the "Sync Data" button in the header to trigger data synchronization
2. **Monitor Status**: Check the sync status on the homepage
3. **View History**: Access sync history through the analytics dashboard

## Development

### Project Structure

```
├── client/                 # Frontend application
│   ├── public/            # Static assets
│   └── src/
│       ├── pages/         # Page components
│       ├── components/    # Reusable UI components
│       ├── lib/           # tRPC client configuration
│       └── contexts/      # React contexts
├── server/                # Backend application
│   ├── _core/            # Core server infrastructure
│   ├── db.ts             # Database query helpers
│   ├── routers.ts        # tRPC route definitions
│   └── dataIngestion.ts  # Data synchronization logic
├── drizzle/              # Database schema and migrations
│   └── schema.ts         # Table definitions
└── shared/               # Shared types and constants
```

### Key Commands

- `pnpm dev`: Start development server
- `pnpm build`: Build for production
- `pnpm db:push`: Push schema changes to database
- `pnpm lint`: Run ESLint

### Adding New Features

1. **Database Changes**: Update `drizzle/schema.ts` and run `pnpm db:push`
2. **Backend Logic**: Add query helpers in `server/db.ts`
3. **API Endpoints**: Define procedures in `server/routers.ts`
4. **Frontend UI**: Create components in `client/src/pages/` and wire with tRPC hooks

## Data Source

This application uses open data from Latvia's Procurement Monitoring Bureau (Iepirkumu uzraudzības birojs).

- **Official Website**: https://www.iub.gov.lv/en/
- **Open Data Service**: https://www.iub.gov.lv/en/open-data
- **Data Format**: JSON files published daily
- **License**: Public domain (open data)

## Future Enhancements

### Planned Features
1. **Automated Daily Sync**: Scheduled cron job for automatic data updates
2. **Email Notifications**: Subscribe to alerts for specific organizations or CPV codes
3. **Multi-Country Support**: Expand to other EU countries with similar open data
4. **Export Functionality**: Download filtered results as CSV/Excel
5. **Saved Searches**: User-specific search preferences and bookmarks
6. **Advanced Analytics**: Spending trends, seasonal patterns, competitive analysis

### Technical Improvements
1. **Caching Layer**: Redis for improved query performance
2. **Full-Text Search**: Elasticsearch integration for better search capabilities
3. **API Rate Limiting**: Protect against abuse
4. **Monitoring**: Application performance monitoring and error tracking
5. **Testing**: Comprehensive unit and integration tests

## Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is open source and available under the MIT License.

## Acknowledgments

- Data provided by Latvia's Procurement Monitoring Bureau (Iepirkumu uzraudzības birojs)
- Built with the Manus platform for rapid full-stack development
- UI components from shadcn/ui
- Charts powered by Recharts

## Contact

For questions, issues, or suggestions, please open an issue on GitHub or contact the maintainers.

---

**Note**: This application is not officially affiliated with Latvia's Procurement Monitoring Bureau. It is an independent project using publicly available open data.
