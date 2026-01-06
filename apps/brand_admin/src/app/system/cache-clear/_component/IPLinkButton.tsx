import Link from "next/link";

const IPLinkButton = ({ domain, path }: { domain: string; path: string }) => {
  return (
    <Link
      href={`${domain}${path}`}
      className="w-full block"
      target="_blank"
      rel="noopener noreferrer">
      <div className="w-full bg-gradient-to-r from-blue-500 to-green-400 text-white text-center font-bold py-3 rounded-lg shadow-lg transition-all hover:scale-105 hover:from-blue-600 hover:to-green-500 cursor-pointer mb-4 border-2 border-blue-400">
        {`${domain}${path}`} 캐시 초기화
      </div>
    </Link>
  );
};

export default IPLinkButton;
