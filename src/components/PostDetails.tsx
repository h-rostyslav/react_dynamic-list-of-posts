import React, { useEffect, useState } from 'react';
import { Loader } from './Loader';
import { NewCommentForm } from './NewCommentForm';
import { Post } from '../types/Post';
import { Comment } from '../types/Comment';
import { client } from '../utils/fetchClient';

type Props = {
  selectedPosts: Post | null;
  isError: boolean;
  setIsError: (setIsError: boolean) => void;
};

export const PostDetails: React.FC<Props> = ({
  selectedPosts,
  isError,
  setIsError,
}) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [postIsLoad, setPostIsLoad] = useState(false);
  const [isFormVisible, setIsFormVisible] = useState(false);

  const handleShowsForm = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setIsFormVisible(true);
  };

  const handleDeleteComment = (commentId: number) => {
    const previousComments = comments;
    const filteredComments = comments.filter(
      comment => comment.id !== commentId,
    );

    setComments(filteredComments);

    client.delete(`/comments/${commentId}`).catch(() => {
      setComments(previousComments);
      setIsError(true);
    });
  };

  useEffect(() => {
    if (!selectedPosts?.id) {
      return;
    }

    setIsError(false);
    setPostIsLoad(true);
    setComments([]);
    client
      .get<Comment[]>(`/comments?postId=${selectedPosts?.id}`)
      .then(result => setComments(result))
      .catch(() => {
        setIsError(true);
      })
      .finally(() => {
        setPostIsLoad(false);
      });
  }, [selectedPosts?.id, setIsError]);

  return (
    <div className="content" data-cy="PostDetails">
      <div className="block">
        {selectedPosts && (
          <>
            <h2 data-cy="PostTitle">
              #{selectedPosts.id}: {selectedPosts.title}
            </h2>
            <p data-cy="PostBody">{selectedPosts.body}</p>
          </>
        )}
      </div>

      <div className="block">
        {postIsLoad ? (
          <Loader />
        ) : isError ? (
          <div className="notification is-danger" data-cy="CommentsError">
            Something went wrong
          </div>
        ) : comments.length === 0 ? (
          <p className="title is-4" data-cy="NoCommentsMessage">
            No comments yet
          </p>
        ) : (
          <p className="title is-4">Comments:</p>
        )}

        {!postIsLoad && !isError && (
          <>
            {comments.map(com => (
              <article
                key={com.id}
                className="message is-small"
                data-cy="Comment"
              >
                <div className="message-header">
                  <a href={`mailto:${com.email}`} data-cy="CommentAuthor">
                    {com.name}
                  </a>
                  <button
                    data-cy="CommentDelete"
                    type="button"
                    className="delete is-small"
                    aria-label="delete"
                    onClick={() => handleDeleteComment(com.id)}
                  >
                    delete button
                  </button>
                </div>

                <div className="message-body" data-cy="CommentBody">
                  {com.body}
                </div>
              </article>
            ))}

            {isFormVisible ? (
              <NewCommentForm
                postId={selectedPosts?.id}
                onCommentCreated={comms =>
                  setComments(prevComment => [...prevComment, comms])
                }
                setIsError={setIsError}
              />
            ) : (
              <button
                data-cy="WriteCommentButton"
                type="button"
                className="button is-link"
                onClick={handleShowsForm}
              >
                Write a comment
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};
