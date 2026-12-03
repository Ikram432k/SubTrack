export default function StatCard({label, value}:{label: string, value: string | number}){
    return(
        <div className="rounded border p-4">
            <p className="text-sm text-gray-600">{label}</p>
            <p className="text-2xl font-semibold">{value}</p>
        </div>
    );
}