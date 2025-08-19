import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { toast } from "sonner";
import { Lightbulb } from "lucide-react";

import { db } from "@/config/firebase.config";
import { LoaderPage } from "@/views/LoaderPage";

import { CustomBreadCrumb } from "@/components/CustomBreadCrumb";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

import type { Interview } from "@/types";
import { QuestionSection } from "@/containers/QuestionSection";

export const MockInterviewPage = () => {
    const { interviewId } = useParams<{ interviewId: string }>();
    const [interview, setInterview] = useState<Interview | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();

    if (!interviewId) {
        navigate("/generate", { replace: true });
    }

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

            fetchInterview();
        }
    }, [interviewId, navigate]);

    if (isLoading) {
        return <LoaderPage className="w-full h-[70vh]" />;
    }

    return (
        <div className="flex flex-col w-full gap-8 py-5">
            <CustomBreadCrumb
                breadCrumbPage="Start"
                breadCrumbItems={[
                    { label: "MockInterviews", link: "/generate" },
                    { label: interview?.position || "", link: `/generate/interview/${interview?.id}` },
                ]}
            />

            <div className="w-full">
                <Alert className="bg-sky-100 border-sky-200 p-4 rounded-lg flex items-start">
                    <Lightbulb className="h-5 w-5 text-sky-600" />
                    <div>
                        <AlertTitle className="text-sky-800 font-semibold"> Important Note </AlertTitle>
                        <AlertDescription className="text-sm text-sky-700 mt-1 leading-relaxed">
                            Please "Record Answer" to begin answering the question. Once you finish the interview, you&apos;ll receive feedback comparing your responses with the ideal answers.
                            <br />
                            <br />
                            <span>
                                <strong className="font-medium">Note:</strong> <span className="font-medium"> Your video never recorded.</span> You can diable the webcam anytime if preferred.
                            </span>
                        </AlertDescription>
                    </div>
                </Alert>
            </div>

            {interview?.questions && interview?.questions.length > 0 &&
                <div className="mt-4 w-full flex flex-col items-start gap-4">
                    <QuestionSection questions={interview?.questions}/>
                </div>
            }
        </div>
    );
};
