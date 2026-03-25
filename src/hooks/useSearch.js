import { useEffect, useState } from "react";
function useSearch(source, searchTerm, searchValue, currentUserId) {
    const [searchResult, setSearchResult] = useState([]);
    const [error, setError] = useState("");
    useEffect(() => {
        if ((searchValue !== "" && searchValue !== null) && searchTerm) {
            setSearchResult([]);
            let queryValue = searchValue;
            if (searchTerm === "completed") {
                queryValue = (searchValue === "true");
            }
            fetch(`http://localhost:3000/${source}?${searchTerm}=${queryValue}&userId=${currentUserId}`)
                .then(res => res.json())
                .then(data => setSearchResult(data))
                .catch(err => {
                    console.error("Search Error:", err);
                    setError("שגיאת שרת - חיפוש נכשל, אנא נסה שוב מאוחר יותר")
                    setSearchResult([]);
                }); 
        } else {
            setSearchResult([]);
        }
    }, [searchValue, source, searchTerm, currentUserId]);
    return searchResult;
}
export default useSearch