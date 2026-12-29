import { branchWhatsAppUrl } from '../data/contact';

interface WhatsAppButtonProps {
  branch: 'trivandrum' | 'bangalore';
  /** Branch name shown on the button */
  label: string;
}

export default function WhatsAppButton({ branch, label }: WhatsAppButtonProps) {
  return (
    <a
      href={branchWhatsAppUrl(branch, `Hello YCDC ${label}, I would like to inquire about a consultation.`)}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginTop: '20px', padding: '12px 20px',
        borderRadius: '9999px', backgroundColor: '#128C7E', color: '#ffffff', fontWeight: 700, fontSize: '0.92rem', textDecoration: 'none'
      }}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true" style={{ flexShrink: 0 }}>
        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.5-5.729-1.45L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.968C16.574 1.97 14.101.943 11.474.943 6.037.943 1.611 5.313 1.607 10.744c-.001 1.674.437 3.313 1.272 4.757l-.995 3.633 3.763-.98zm12.355-6.388c-.328-.164-1.94-.959-2.24-1.069-.3-.11-.518-.164-.738.164-.22.329-.85.85-1.042 1.069-.19.22-.382.246-.71.082-.328-.164-1.386-.511-2.64-1.631-.975-.87-1.633-1.947-1.824-2.274-.19-.328-.02-.505.143-.669.148-.148.328-.383.493-.574.165-.19.22-.328.328-.546.11-.22.055-.41-.028-.574-.082-.164-.738-1.78-.997-2.42-.25-.6-.525-.515-.71-.523-.19-.009-.41-.01-.628-.01-.22 0-.573.082-.873.41-.3.329-1.147 1.122-1.147 2.733 0 1.61 1.173 3.167 1.336 3.386.164.22 2.307 3.523 5.59 4.947.78.338 1.39.54 1.86.689.784.249 1.497.213 2.06.13.628-.092 1.94-.793 2.214-1.56.273-.767.273-1.423.19-1.56-.081-.137-.3-.22-.628-.383z" />
      </svg>
      <span>WhatsApp {label}</span>
    </a>
  );
}
