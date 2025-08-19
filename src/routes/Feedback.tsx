import { useEffect, useState } from "react";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { CircleCheck, Star } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { db } from "@/config/firebase.config";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import type { Interview } from "@/types";
import { toast } from "sonner";
import { InterviewPin } from "@/components/InterviewPin";
import { CustomBreadCrumb } from "@/components/CustomBreadCrumb";
import { Headings } from "@/components/Headings";
import { cn } from "@/lib/utils";

interface FeedbackItem {
    id: string;
    question: string;
    user_ans: string;
    correct_ans: string;
    feedback: string;
    ratings: number;
    createdAt?: any;
}

export const Feedback = () => {
    const { interviewId } = useParams<{ interviewId: string }>();
    const [interview, setInterview] = useState<Interview | null>(null);
    const [, setIsLoading] = useState(false);
    const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);
    const [activeFeed, setActiveFeed] = useState("");
    const [overallRating, setOverallRating] = useState<number>(0);
    const navigate = useNavigate();

    if (!interviewId) navigate("/generate", { replace: true });

    useEffect(() => {
        if (interviewId) {
            const fetchInterview = async () => {
                setIsLoading(true);
                try {
                    const interviewDoc = await getDoc(doc(db, "interviews", interviewId));
                    if (interviewDoc.exists()) {
                        setInterview({ ...interviewDoc.data() } as Interview);
                    } else {
                        navigate("/generate", { replace: true })
                    }
                } catch (error) {
                    console.log(error);
                    toast("Error", {
                        description: "Something went wrong. Please try again later... "
                    });
                } finally {
                    setIsLoading(false);
                }
            };

            const fetchFeedback = async () => {
                if (!interviewId) return;

                try {
                    const q = query(
                        collection(db, "userAnswers"),
                        where("mockIdRef", "==", interviewId)
                    );
                    const querySnapshot = await getDocs(q);

                    const results: FeedbackItem[] = [];
                    let totalRatings = 0;

                    querySnapshot.forEach((doc) => {
                        const data = doc.data() as FeedbackItem;
                        results.push({ ...data, id: doc.id });
                        totalRatings += data.ratings;
                    });

                    setFeedbackList(results);

                    if (results.length > 0) {
                        setOverallRating(totalRatings / results.length);
                    }
                } catch (error) {
                    console.error("Error fetching feedback:", error);
                }
            };

            fetchInterview();
            fetchFeedback();
        };
    }, [interviewId, navigate]);

    return (
        <div className="p-6 flex flex-col w-full gap-8 py-5">
            <div className="flex items-center justify-between w-full gap-2">
                <CustomBreadCrumb
                    breadCrumbPage={"Feedback"}
                    breadCrumbItems={[
                        { label: "Mock Interviews", link: "/generate" },
                        { label: `${interview?.position}`, link: `/generate/interview/${interview?.id}` },
                    ]}
                />
            </div>

            <Headings
                title="Congratulations...!"
                description="Your personalized feedback is now available. Dive in to see your
                strengths, areas for improvement, and tips to help you ace your next
                interview."
            />

            <p className="mt-4 text-lg font-semibold text-muted-foreground">
                Your overall interview ratings:{" "}
                <span className="text-emerald-500 font-semibold text-xl">{overallRating.toFixed(1)}</span> /10
            </p>

            {interview && <InterviewPin data={interview} onMockPage />}

            <Headings title="Interview Feedback" isSubHeading />

            <Accordion type="single" collapsible className="mt-4">
                {feedbackList.map((item, index) => (
                    <AccordionItem
                        key={item.id}
                        value={`item-${index}`}
                        className="border rounded-xl shadow-md"
                    >
                        <AccordionTrigger
                            onClick={() => setActiveFeed(item.id)} 
                            className={cn(
                                "px-5 py-4 items-center justify-between text-base font-medium transition-all",
                                activeFeed === item.id
                                    ? "bg-gradient-to-r from-purple-50 to-blue-50"
                                    : "hover:bg-gray-50"
                        )}>
                            <div className="text-lg font-semibold text-gray-700 flex items-center">
                                {item.question}
                            </div>
                        </AccordionTrigger>

                        <AccordionContent className="px-5 py-6 bg-white rounded-b-lg space-y-5 shadow-inner">
                            <div className="text-lg font-semibold to-gray-700">
                                <Star className="inline mr-2 text-yellow-400"/>
                                Rating: {item.ratings} / 10
                            </div>

                            <Card className="border-none space-y-3 p-4 bg-green-50 rounded-lg shadow-md">
                                <CardTitle className="flex items-center">
                                    <CircleCheck className="mr-2 text-green-600"/>
                                    Expected Answer
                                </CardTitle>

                                <CardDescription className="font-medium text-gray-700">
                                    {item.correct_ans}
                                </CardDescription>
                            </Card>

                            <Card className="border-none space-y-3 p-4 bg-blue-50 rounded-lg shadow-md">
                                <CardTitle className="flex items-center">
                                    <CircleCheck className="mr-2 text-blue-600"/>
                                    Your Answer
                                </CardTitle>

                                <CardDescription className="font-medium text-gray-700">
                                    {item.user_ans}
                                </CardDescription>
                            </Card>

                            <Card className="border-none space-y-3 p-4 bg-red-50 rounded-lg shadow-md">
                                <CardTitle className="flex items-center">
                                    <CircleCheck className="mr-2 text-red-600"/>
                                    feedback
                                </CardTitle>

                                <CardDescription className="font-medium text-gray-700">
                                    {item.feedback}
                                </CardDescription>
                            </Card>
                        </AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
        </div>
    );
};
